export interface ICacheProvider {

    close(): Promise<void>
    set(key: string, value: string, ttl?: number,secondsToken?:string): Promise<string>;

    get(key: string): Promise<string | null>;

    delete(key: string): Promise<number>;

    getTtl(key: string): Promise<number>;

    setAdd(key: string, value: string): Promise<number>;

    setRem(key: string, value: string): Promise<number>;

    setMembers(key: string): Promise<string[]>;

    setIsMember(key: string, value: string): Promise<number>;
}