import { Injectable, HttpException, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { AxiosRequestConfig, Method, AxiosError } from 'axios';
import { firstValueFrom } from 'rxjs';
import { ServiceConfig, ServiceName } from './service-config';

export interface ProxyRequestOptions {
  service: ServiceName;
  path: string;
  method: Method;
  data?: unknown;
  headers?: Record<string, string>;
  params?: Record<string, string>;
}

@Injectable()
export class ProxyService {
  private readonly logger = new Logger(ProxyService.name);

  constructor(
    private readonly httpService: HttpService,
    private readonly serviceConfig: ServiceConfig
  ) {}

  async forward<T>(options: ProxyRequestOptions): Promise<T> {
    const { service, path, method, data, headers, params } = options;

    const baseUrl = this.serviceConfig.getServiceUrl(service);
    const url = `${baseUrl}${path}`;

    const config: AxiosRequestConfig = {
      method,
      url,
      data,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      params,
    };

    this.logger.debug(`Proxying ${method} request to ${url}`);

    try {
      const response = await firstValueFrom(this.httpService.request<T>(config));
      return response.data;
    } catch (err) {
      const error = err as AxiosError;
      this.logger.error(
        `Error proxying request to ${url}: ${error.message}`,
        error.stack
      );

      if (error.response) {
        throw new HttpException(
          (error.response.data as string) || 'Service error',
          error.response.status
        );
      }

      if (error.code === 'ECONNREFUSED') {
        throw new HttpException(
          `Service ${service} is unavailable`,
          503
        );
      }

      throw new HttpException('Internal gateway error', 500);
    }
  }

  async get<T>(
    service: ServiceName,
    path: string,
    params?: Record<string, string>,
    headers?: Record<string, string>
  ): Promise<T> {
    return this.forward<T>({
      service,
      path,
      method: 'GET',
      params,
      headers,
    });
  }

  async post<T>(
    service: ServiceName,
    path: string,
    data?: unknown,
    headers?: Record<string, string>
  ): Promise<T> {
    return this.forward<T>({
      service,
      path,
      method: 'POST',
      data,
      headers,
    });
  }

  async put<T>(
    service: ServiceName,
    path: string,
    data?: unknown,
    headers?: Record<string, string>
  ): Promise<T> {
    return this.forward<T>({
      service,
      path,
      method: 'PUT',
      data,
      headers,
    });
  }

  async patch<T>(
    service: ServiceName,
    path: string,
    data?: unknown,
    headers?: Record<string, string>
  ): Promise<T> {
    return this.forward<T>({
      service,
      path,
      method: 'PATCH',
      data,
      headers,
    });
  }

  async delete<T>(
    service: ServiceName,
    path: string,
    headers?: Record<string, string>
  ): Promise<T> {
    return this.forward<T>({
      service,
      path,
      method: 'DELETE',
      headers,
    });
  }
}
