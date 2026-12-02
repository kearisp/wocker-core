import {Inject, Injectable} from "../decorators";
import {WriteStreamService} from "./WriteStreamService";
import {STDOUT_KEY} from "../env";


@Injectable("CORE_STDOUT_SERVICE")
export class StdoutService extends WriteStreamService {
    public constructor(
        @Inject(STDOUT_KEY)
        stream: NodeJS.WriteStream
    ) {
        super(stream);
    }
}
