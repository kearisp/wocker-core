import {Inject, Injectable} from "../decorators";
import {ReadStreamService} from "./ReadStreamService";
import {STDIN_KEY} from "../env";


@Injectable("CORE_STDIN_SERVICE")
export class StdinService extends ReadStreamService {
    public constructor(
        @Inject(STDIN_KEY)
        stream: NodeJS.ReadStream
    ) {
        super(stream);
    }
}
