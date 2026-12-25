import fs from "node:fs";
import path from "node:path";

/** Whether a site path such as "/blog/x.jpg" is a file under public/. */
export function publicFileExists(sitePath: string): boolean {
  const file = path.join(process.cwd(), "public", decodeURI(sitePath));
  return fs.existsSync(file) && fs.statSync(file).isFile();
}
