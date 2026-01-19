import {
  Injectable,
  Logger,
  NotFoundException,
  ForbiddenException,
  Inject,
} from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import {
  CreateKnowledgeSourceDto,
  UpdateKnowledgeSourceDto,
  KnowledgeSourceResponseDto,
  KnowledgeSourceType,
  ProcessingStatus,
} from './dto/knowledge.dto';

export interface KnowledgeSourceEntity {
  id: string;
  user_id: string;
  training_id: string | null;
  title: string;
  type: KnowledgeSourceType;
  content: string | null;
  url: string | null;
  file_url: string | null;
  file_name: string | null;
  file_size: number | null;
  mime_type: string | null;
  processing_status: ProcessingStatus;
  extracted_text: string | null;
  created_at: string;
  updated_at: string;
}

@Injectable()
export class KnowledgeService {
  private readonly logger = new Logger(KnowledgeService.name);

  constructor(@Inject('SUPABASE_CLIENT') private supabase: SupabaseClient) {}

  async findAll(
    userId: string,
    trainingId?: string
  ): Promise<KnowledgeSourceResponseDto[]> {
    let query = this.supabase
      .from('knowledge_sources')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (trainingId) {
      query = query.eq('training_id', trainingId);
    }

    const { data, error } = await query;

    if (error) throw error;
    return (data || []).map(this.mapToResponse);
  }

  async findById(id: string, userId: string): Promise<KnowledgeSourceResponseDto> {
    const { data, error } = await this.supabase
      .from('knowledge_sources')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      throw new NotFoundException(`Knowledge source with ID ${id} not found`);
    }

    if (data.user_id !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return this.mapToResponse(data);
  }

  async create(
    userId: string,
    dto: CreateKnowledgeSourceDto
  ): Promise<KnowledgeSourceResponseDto> {
    const processingStatus =
      dto.type === KnowledgeSourceType.TEXT
        ? ProcessingStatus.COMPLETED
        : ProcessingStatus.PENDING;

    const { data, error } = await this.supabase
      .from('knowledge_sources')
      .insert({
        user_id: userId,
        training_id: dto.trainingId || null,
        title: dto.title,
        type: dto.type,
        content: dto.content || null,
        url: dto.url || null,
        processing_status: processingStatus,
        extracted_text: dto.type === KnowledgeSourceType.TEXT ? dto.content : null,
      })
      .select()
      .single();

    if (error) throw error;

    this.logger.log(`Created knowledge source: ${data.id} for user: ${userId}`);
    return this.mapToResponse(data);
  }

  async createFromUrl(
    userId: string,
    dto: CreateKnowledgeSourceDto
  ): Promise<KnowledgeSourceResponseDto> {
    if (!dto.url) {
      throw new Error('URL is required for URL type knowledge source');
    }

    const source = await this.create(userId, {
      ...dto,
      type: KnowledgeSourceType.URL,
    });

    // Queue URL extraction job (would integrate with BullMQ in production)
    this.logger.log(`Queued URL extraction for knowledge source: ${source.id}`);

    return source;
  }

  async createFromFile(
    userId: string,
    title: string,
    file: {
      buffer: Buffer;
      originalname: string;
      mimetype: string;
      size: number;
    },
    trainingId?: string
  ): Promise<KnowledgeSourceResponseDto> {
    // Upload file to Supabase Storage
    const filePath = `knowledge/${userId}/${Date.now()}-${file.originalname}`;

    const { error: uploadError } = await this.supabase.storage
      .from('files')
      .upload(filePath, file.buffer, {
        contentType: file.mimetype,
      });

    if (uploadError) throw uploadError;

    // Get public URL
    const { data: urlData } = this.supabase.storage
      .from('files')
      .getPublicUrl(filePath);

    const { data, error } = await this.supabase
      .from('knowledge_sources')
      .insert({
        user_id: userId,
        training_id: trainingId || null,
        title,
        type: KnowledgeSourceType.FILE,
        file_url: urlData.publicUrl,
        file_name: file.originalname,
        file_size: file.size,
        mime_type: file.mimetype,
        processing_status: ProcessingStatus.PENDING,
      })
      .select()
      .single();

    if (error) throw error;

    // Queue file processing job
    this.logger.log(`Queued file processing for knowledge source: ${data.id}`);

    return this.mapToResponse(data);
  }

  async update(
    id: string,
    userId: string,
    dto: UpdateKnowledgeSourceDto
  ): Promise<KnowledgeSourceResponseDto> {
    await this.findById(id, userId);

    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if (dto.title !== undefined) updates['title'] = dto.title;
    if (dto.content !== undefined) {
      updates['content'] = dto.content;
      updates['extracted_text'] = dto.content;
    }

    const { data, error } = await this.supabase
      .from('knowledge_sources')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return this.mapToResponse(data);
  }

  async delete(id: string, userId: string): Promise<void> {
    const source = await this.findById(id, userId);

    // Delete file from storage if exists
    if (source.fileUrl) {
      const filePath = source.fileUrl.split('/').slice(-3).join('/');
      await this.supabase.storage.from('files').remove([filePath]);
    }

    const { error } = await this.supabase
      .from('knowledge_sources')
      .delete()
      .eq('id', id);

    if (error) throw error;
    this.logger.log(`Deleted knowledge source: ${id}`);
  }

  async updateProcessingStatus(
    id: string,
    status: ProcessingStatus,
    extractedText?: string
  ): Promise<void> {
    const updates: Record<string, unknown> = {
      processing_status: status,
      updated_at: new Date().toISOString(),
    };

    if (extractedText !== undefined) {
      updates['extracted_text'] = extractedText;
    }

    const { error } = await this.supabase
      .from('knowledge_sources')
      .update(updates)
      .eq('id', id);

    if (error) throw error;
  }

  private mapToResponse(entity: KnowledgeSourceEntity): KnowledgeSourceResponseDto {
    return {
      id: entity.id,
      userId: entity.user_id,
      trainingId: entity.training_id || undefined,
      title: entity.title,
      type: entity.type,
      content: entity.content || undefined,
      url: entity.url || undefined,
      fileUrl: entity.file_url || undefined,
      fileName: entity.file_name || undefined,
      fileSize: entity.file_size || undefined,
      mimeType: entity.mime_type || undefined,
      processingStatus: entity.processing_status,
      extractedText: entity.extracted_text || undefined,
      createdAt: entity.created_at,
      updatedAt: entity.updated_at,
    };
  }
}
