export enum AIProviderCapability {
  CHAT = 'chat',
  COMPLETION = 'completion',
  EMBEDDING = 'embedding',
  VISION = 'vision',
  TOOL_USE = 'tool_use',
  STREAMING = 'streaming',
}

export enum AIProviderType {
  OPENAI = 'openai',
  ANTHROPIC = 'anthropic',
  OLLAMA = 'ollama',
  GROQ = 'groq',
  OPENROUTER = 'openrouter',
  CUSTOM = 'custom',
}

export interface AIProvider {
  id: string;
  name: string;
  type: AIProviderType;
  endpoint: string;
  apiKey: string;
  models: string[];
  defaultModel: string;
  capabilities: AIProviderCapability[];
  isEnabled: boolean;
  isDefault: boolean;
}

export interface AIProviderCreate {
  name: string;
  type: AIProviderType;
  endpoint: string;
  apiKey: string;
  models: string[];
  defaultModel?: string;
  capabilities?: AIProviderCapability[];
}

export interface AIProviderUpdate {
  name?: string;
  endpoint?: string;
  apiKey?: string;
  models?: string[];
  defaultModel?: string;
  capabilities?: AIProviderCapability[];
  isEnabled?: boolean;
  isDefault?: boolean;
}

export interface AIConnectionTest {
  success: boolean;
  status: number;
  message: string;
}

export interface AISettings {
  provider: string;
  model: string;
  temperature: number;
  maxTokens: number;
  streaming: boolean;
  embeddingProvider: string;
}

export class AIProviderAPI {
  async getProviders(): Promise<AIProvider[]> {
    return await (window as any).electron.invoke('ai:get-providers');
  }

  async getProvider(id: string): Promise<AIProvider | null> {
    return await (window as any).electron.invoke('ai:get-provider', id);
  }

  async getEnabledProviders(): Promise<AIProvider[]> {
    return await (window as any).electron.invoke('ai:get-enabled-providers');
  }

  async getDefaultProvider(): Promise<AIProvider> {
    return await (window as any).electron.invoke('ai:get-default-provider');
  }

  async getAvailablePresets(): Promise<string[]> {
    return await (window as any).electron.invoke('ai:get-available-presets');
  }

  async getPreset(presetName: string): Promise<any> {
    return await (window as any).electron.invoke('ai:get-preset', presetName);
  }

  async addProvider(provider: AIProviderCreate): Promise<AIProvider> {
    return await (window as any).electron.invoke('ai:add-provider', provider);
  }

  async addProviderFromPreset(presetName: string, apiKey: string = ''): Promise<AIProvider> {
    return await (window as any).electron.invoke('ai:add-provider-from-preset', presetName, apiKey);
  }

  async updateProvider(id: string, updates: AIProviderUpdate): Promise<AIProvider> {
    return await (window as any).electron.invoke('ai:update-provider', id, updates);
  }

  async deleteProvider(id: string): Promise<void> {
    return await (window as any).electron.invoke('ai:delete-provider', id);
  }

  async setDefaultProvider(id: string): Promise<void> {
    return await (window as any).electron.invoke('ai:set-default-provider', id);
  }

  async toggleProvider(id: string, enabled: boolean): Promise<void> {
    return await (window as any).electron.invoke('ai:toggle-provider', id, enabled);
  }

  async testConnection(id: string): Promise<AIConnectionTest> {
    return await (window as any).electron.invoke('ai:test-connection', id);
  }

  async fetchModels(id: string): Promise<string[]> {
    return await (window as any).electron.invoke('ai:fetch-models', id);
  }

  async getSettings(): Promise<AISettings> {
    const items = await (window as any).electron.invoke('storage:get-items');
    return {
      provider: items['aiProvider'] || 'openai-default',
      model: items['aiModel'] || 'gpt-4o',
      temperature: parseFloat(items['aiTemperature'] || '0.7'),
      maxTokens: parseInt(items['aiMaxTokens'] || '4096', 10),
      streaming: items['aiStreaming'] === 'true',
      embeddingProvider: items['aiEmbeddingProvider'] || 'openai-default',
    };
  }

  async updateSettings(settings: Partial<AISettings>): Promise<void> {
    const changes: Record<string, string | null> = {};
    
    if (settings.provider !== undefined) {
      changes['aiProvider'] = settings.provider;
    }
    if (settings.model !== undefined) {
      changes['aiModel'] = settings.model;
    }
    if (settings.temperature !== undefined) {
      changes['aiTemperature'] = String(settings.temperature);
    }
    if (settings.maxTokens !== undefined) {
      changes['aiMaxTokens'] = String(settings.maxTokens);
    }
    if (settings.streaming !== undefined) {
      changes['aiStreaming'] = String(settings.streaming);
    }
    if (settings.embeddingProvider !== undefined) {
      changes['aiEmbeddingProvider'] = settings.embeddingProvider;
    }

    await (window as any).electron.invoke('storage:update-items', changes);
  }
}

export const aiProviderAPI = new AIProviderAPI();
