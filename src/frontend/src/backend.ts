// Stub backend interface — DunkiT is a frontend-only app using localStorage
// This file satisfies the platform's build contract but is not used at runtime.

export type backendInterface = Record<string, never>;

export interface CreateActorOptions {
  agentOptions?: Record<string, unknown>;
  actorOptions?: Record<string, unknown>;
}

export class ExternalBlob {
  private _bytes: Uint8Array;
  onProgress?: (progress: number) => void;

  constructor(bytes: Uint8Array) {
    this._bytes = bytes;
  }

  async getBytes(): Promise<Uint8Array> {
    return this._bytes;
  }

  static fromURL(_url: string): ExternalBlob {
    return new ExternalBlob(new Uint8Array());
  }
}

export function createActor(
  _canisterId: string,
  _uploadFile?: unknown,
  _downloadFile?: unknown,
  _options?: CreateActorOptions,
): backendInterface {
  return {} as backendInterface;
}

export const canisterId = "";
export default {};
