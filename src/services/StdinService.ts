import {Inject, Injectable} from "../decorators";
import {STDIN_KEY} from "../env";
import {ReadStreamService} from "./ReadStreamService";


@Injectable("CORE_STDIN_SERVICE")
export class StdinService extends ReadStreamService {
    public constructor(
        @Inject(STDIN_KEY)
        stream: NodeJS.ReadStream
    ) {
        super(stream);
    }
}
