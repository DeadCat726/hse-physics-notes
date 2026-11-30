import { createServer } from "node:http"
import { fileURLToPath } from "node:url"
import { existsSync } from "node:fs"
import serve from "serve-handler"

const directory = fileURLToPath(new URL("../public/", import.meta.url))
const port = Number(process.env.PORT || 8080)

if (!existsSync(directory + "index.html")) {
  console.error("Сначала выполните npm run build.")
  process.exit(1)
}

const server = createServer((request, response) => {
  return serve(request, response, { public: directory, cleanUrls: true, directoryListing: false })
})
server.listen(port, "127.0.0.1", () => console.log("http://127.0.0.1:" + port + "/"))
