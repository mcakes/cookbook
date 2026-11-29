// gray-matter expects a global Buffer, which browsers don't provide.
import { Buffer } from "buffer";

const g = globalThis as { Buffer?: typeof Buffer };
g.Buffer ??= Buffer;
