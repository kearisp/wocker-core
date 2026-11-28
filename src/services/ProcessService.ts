import Path from "path";
import type {Direction} from "readline";
import {Injectable} from "../decorators";
import {StdinService} from "./StdinService";
import {StdoutService} from "./StdoutService";
import {StderrService} from "./StderrService";


@Injectable("CORE_PROCESS_SERVICE")
export class ProcessService {
    public constructor(
        protected readonly stdinService: StdinService,
        protected readonly stdoutService: StdoutService,
        protected readonly stderrService: StderrService
    ) {}

    public get UID(): string | undefined {
        if(!process.getuid) {
            return undefined;
        }

        return `${process.getuid()}`;
    }

    public get GID(): string | undefined {
        if(!process.getgid) {
            return undefined;
        }

        return `${process.getgid()}`;
    }

    public get exitCode() {
        return process.exitCode;
    }

    public set exitCode(exitCode: number | string | undefined | null) {
        process.exitCode = exitCode;
    }

    /** @deprecated */
    public get rows(): number {
        return this.stdoutService.rows;
    }

    /** @deprecated */
    public get columns(): number {
        return this.stdoutService.columns;
    }

    /** @deprecated */
    public get stdin(): NodeJS.ReadStream {
        return this.stdinService.stream;
    }

    /** @deprecated */
    public get stdout(): NodeJS.WriteStream {
        return this.stdoutService.stream;
    }

    /** @deprecated */
    public get stderr(): NodeJS.WriteStream {
        return this.stderrService.stream;
    }

    public pwd(path: string = ""): string {
        return Path.join(process.cwd(), path);
    }

    public cd(path: string): void {
        this.chdir(Path.isAbsolute(path) ? path : this.pwd(path));
    }

    public chdir(path: string): void {
        process.chdir(path);
    }

    /** @deprecated */
    public write(chunk: string | Buffer): boolean {
        return this.stdoutService.write(chunk);
    }

    public getEnv(key: string): string | undefined;
    public getEnv(key: string, byDefault: string): string;
    public getEnv(key: string, byDefault?: string): string | undefined {
        if(key in process.env) {
            return process.env[key];
        }

        return byDefault;
    }

    public setEnv(key: string, value: string): void {
        process.env[key] = value;
    }

    /** @deprecated */
    public moveCursor(dx: number, dy: number): void {
        this.stdoutService.moveCursor(dx, dy);
    }

    /** @deprecated */
    public cursorTo(x: number, y?: number): void {
        this.stdoutService.cursorTo(x, y);
    }

    /** @deprecated */
    public clearLine(dir: Direction): void {
        this.stdoutService.clearLine(dir);
    }

    /** @deprecated */
    public saveCursor(): void {
        this.stdoutService.saveCursor();
    }

    /** @deprecated */
    public restoreCursor(): void {
        this.stdoutService.restoreCursor();
    }

    public on(type: string, handler: () => void): () => void {
        process.on(type, handler);

        return () => {
            process.off(type, handler);
        };
    }
}
