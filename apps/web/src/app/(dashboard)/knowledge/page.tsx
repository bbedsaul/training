'use client';

import { useState } from 'react';
import { Plus, Search, FileText, Link as LinkIcon, Upload, MoreVertical, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';

interface KnowledgeSource {
  id: string;
  title: string;
  type: 'text' | 'url' | 'file';
  processingStatus: 'pending' | 'processing' | 'completed' | 'failed';
  createdAt: string;
}

export default function KnowledgePage() {
  const [search, setSearch] = useState('');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newSource, setNewSource] = useState<{
    title: string;
    type: 'text' | 'url' | 'file';
    content: string;
    url: string;
  }>({
    title: '',
    type: 'text',
    content: '',
    url: '',
  });

  // Mock data - would be replaced with actual API calls
  const sources: KnowledgeSource[] = [
    {
      id: '1',
      title: 'Company Values and Culture',
      type: 'text',
      processingStatus: 'completed',
      createdAt: new Date().toISOString(),
    },
    {
      id: '2',
      title: 'Development Best Practices',
      type: 'url',
      processingStatus: 'completed',
      createdAt: new Date().toISOString(),
    },
  ];

  const filteredSources = sources.filter((source) =>
    source.title.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = () => {
    // Would call API here
    setShowAddDialog(false);
    setNewSource({ title: '', type: 'text' as const, content: '', url: '' });
  };

  return (
    <div className="p-4 lg:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Knowledge Base</h1>
          <p className="text-muted-foreground">
            Manage reference materials for AI-assisted content generation
          </p>
        </div>
        <Button onClick={() => setShowAddDialog(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Source
        </Button>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search knowledge sources..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {filteredSources.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground mb-4">No knowledge sources found</p>
            <Button onClick={() => setShowAddDialog(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Your First Source
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredSources.map((source) => (
            <Card key={source.id}>
              <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                <div className="space-y-1">
                  <CardTitle className="text-base flex items-center gap-2">
                    {source.type === 'text' && <FileText className="h-4 w-4 text-blue-500" />}
                    {source.type === 'url' && <LinkIcon className="h-4 w-4 text-green-500" />}
                    {source.type === 'file' && <Upload className="h-4 w-4 text-purple-500" />}
                    {source.title}
                  </CardTitle>
                  <Badge
                    variant={source.processingStatus === 'completed' ? 'default' : 'secondary'}
                    className="text-xs"
                  >
                    {source.processingStatus}
                  </Badge>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>View</DropdownMenuItem>
                    <DropdownMenuItem>Edit</DropdownMenuItem>
                    <DropdownMenuItem className="text-destructive">
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-xs">
                  Added {new Date(source.createdAt).toLocaleDateString()}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Add Knowledge Source</DialogTitle>
            <DialogDescription>
              Add reference material to help AI generate better content
            </DialogDescription>
          </DialogHeader>
          <Tabs
            value={newSource.type}
            onValueChange={(v) => setNewSource({ ...newSource, type: v as 'text' | 'url' | 'file' })}
          >
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="text">
                <FileText className="mr-2 h-4 w-4" />
                Text
              </TabsTrigger>
              <TabsTrigger value="url">
                <LinkIcon className="mr-2 h-4 w-4" />
                URL
              </TabsTrigger>
              <TabsTrigger value="file">
                <Upload className="mr-2 h-4 w-4" />
                File
              </TabsTrigger>
            </TabsList>
            <div className="mt-4 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  placeholder="Enter a title for this source"
                  value={newSource.title}
                  onChange={(e) => setNewSource({ ...newSource, title: e.target.value })}
                />
              </div>
              <TabsContent value="text" className="mt-0 space-y-2">
                <Label htmlFor="content">Content</Label>
                <Textarea
                  id="content"
                  placeholder="Paste your text content here..."
                  value={newSource.content}
                  onChange={(e) => setNewSource({ ...newSource, content: e.target.value })}
                  rows={6}
                />
              </TabsContent>
              <TabsContent value="url" className="mt-0 space-y-2">
                <Label htmlFor="url">URL</Label>
                <Input
                  id="url"
                  type="url"
                  placeholder="https://example.com/article"
                  value={newSource.url}
                  onChange={(e) => setNewSource({ ...newSource, url: e.target.value })}
                />
              </TabsContent>
              <TabsContent value="file" className="mt-0 space-y-2">
                <Label>Upload File</Label>
                <div className="border-2 border-dashed rounded-lg p-8 text-center">
                  <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Drag and drop or click to upload
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    PDF, DOC, DOCX, TXT (max 10MB)
                  </p>
                </div>
              </TabsContent>
            </div>
          </Tabs>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleAdd} disabled={!newSource.title}>
              Add Source
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
