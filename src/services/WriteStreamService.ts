import Readline, {Direction} from "readline";


export class WriteStreamService {
    public constructor(
        public readonly stream: NodeJS.WriteStream
    ) {}

    public get isTTY(): boolean {
        return Boolean(this.stream.isTTY);
    }

    public get rows(): number {
        return this.stream.rows;
    }

    public get columns(): number {
        return this.stream.columns;
    }

    public write(chunk: string | Buffer): boolean {
        return this.stream.write(chunk);
    }

    public moveCursor(dx: number, dy: number): void {
        Readline.moveCursor(this.stream, dx, dy);
    }

    public cursorTo(x: number, y?: number): void {
        Readline.cursorTo(this.stream, x, y);
    }

    public clearLine(dir: Direction): void {
        Readline.clearLine(this.stream, dir);
    }

    public saveCursor(): void {
        this.write("\x1b[s");
    }

    public restoreCursor(): void {
        this.write("\x1b[u");
    }

    public getWindowSize(): [number, number] {
        return this.stream.getWindowSize();
    }

    public on(type: string, handle: () => void) {
        this.stream.on(type, handle);

        return () => {
            this.stream.off(type, handle);
        };
    }
}
