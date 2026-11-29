export class StorageManager<T> {
  private readonly storageKey: string;

  constructor(storageKey: string) {
    this.storageKey = storageKey;
  }

  public simpan(data: T[]): void {
    localStorage.setItem(this.storageKey, JSON.stringify(data));
  }

  public muat(dataAwal: T[]): T[] {
    const raw = localStorage.getItem(this.storageKey);
    if (!raw) {
      return dataAwal;
    }

    try {
      return JSON.parse(raw) as T[];
    } catch {
      return dataAwal;
    }
  }
}
