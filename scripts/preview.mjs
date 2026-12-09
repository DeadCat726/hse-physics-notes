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
  // serve-handler puts the file name into Content-Disposition. Node 24 refuses non-ASCII
  // header values, so a page like «основная-теорема-алгебры» crashed the preview server.
  const writeHead = response.writeHead
  response.writeHead = function (status, ...rest) {
    for (const headers of rest) {
      const value = headers && typeof headers === "object" && headers["Content-Disposition"]
      if (typeof value === "string")
        headers["Content-Disposition"] = value.replace(/[^\x20-\x7e]/g, "_")
    }
    return writeHead.call(this, status, ...rest)
  }
  return serve(request, response, { public: directory, cleanUrls: true, directoryListing: false })
})
// HOST=0.0.0.0 opens the preview to other devices in the same network (a phone on the same Wi-Fi).
const host = process.env.HOST || "127.0.0.1"
server.listen(port, host, async () => {
  console.log("http://127.0.0.1:" + port + "/")
  if (host === "127.0.0.1") return
  const { networkInterfaces } = await import("node:os")
  for (const list of Object.values(networkInterfaces()))
    for (const net of list ?? [])
      if (net.family === "IPv4" && !net.internal)
        console.log("С телефона в той же сети: http://" + net.address + ":" + port + "/")
})
