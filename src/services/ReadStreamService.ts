export abstract class ReadStreamService {
    public constructor(
        public readonly stream: NodeJS.ReadStream
    ) {}

    public get isTTY(): boolean {
        return Boolean(this.stream.isTTY);
    }

    public setRawMode(mode: boolean): void {
        if(!this.isTTY) {
            return;
        }

        this.stream.setRawMode(mode);
    }
}
