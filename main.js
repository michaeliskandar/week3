// const http = require("node:http")
// let port = 3000;
// function listen() {
//     return httpServer.listen(port, '127.0.0.1', () => {
//         console.log(`server is running on port ${port}`);

//     })

// }
// const httpServer = http.createServer((req, res) => {

// })
// listen()

// const { error } = require('node:console');
// const http = require('node:http');
// let port = 3000;
// function listen() {
//     return httpServer.listen(port, '127.0.0.1', () => {
//         console.log(`server is launching on port ${port}`);

//     })

// }

// const httpServer = http.createServer((req, res) => {
//     console.log(req);
//     const { url, method } = req;
//     console.log(url, method);
//     if (method === "GET" && url === "/") {
//         res.writeHead(200, { 'content-type': 'application/json' })
//         res.write("<h1>Welcome Page</h1>")
//         res.end()
//     }
//     else if (method === "POST" && url === "/signup") {
//         res.writeHead(201, { 'content-type': 'application/json' })
//         res.write("<h1>Welcome Page</h1>")
//         res.end()
//     }
//     else {
//         res.writeHead(404, { 'content-type': 'application/json' })
//         res.end("<h1>page 404 not found</h1>")
//     }
// })
// listen()
// httpServer.on("error", (error) => {
//     console.log(error);

// })
// if (error.code === "EADDRINUSE") {
//     ++port;
//     listen()
// }
// else {
//     httpServer.close()
// }
// httpServer.on("close", () => {
//     console.log(`server is offline`);

// })

//Q1
// const path = require('node:path');
// const fs = require('node:fs');
// const { loadavg } = require('node:os');
// const filePath = path.resolve("big.txt");
// const readableStream = fs.createReadStream(filePath, { encoding: "utf8", highWaterMark: 100 });
// readableStream.on("data", (chunk) => {
//     console.log("===================================================");
//     console.log(chunk);


// })
// readableStream.on("end", () => {
//     console.log("End streaming");

// })
// readableStream.on("error", (err) => {
//     console.log("ERORR", err);

// })


//Q2
// const path = require('node:path');
// const fs = require('node:fs');
// const copyPath = path.resolve("big.txt");
// const pastPath = path.resolve("past.txt")
// const readableStream = fs.createReadStream(copyPath, { encoding: "utf8" })
// const writeStream = fs.createWriteStream(pastPath)
// readableStream.on("data", (chunk) => {
//     writeStream.write(chunk)
// })
// readableStream.on("end", () => {
//     writeStream.end()
//     console.log("End of copy");

// })

// writeStream.on("error", (err) => {
//     console.log("Error", err);

// })
// readableStream.on("error", (err) => {
//     console.log("Error", err);

// })

//Q3
// const path = require('node:path');
// const fs = require('node:fs');
// const zlib = require('zlib');
// const { pipeline } = require('node:stream');
// const writePath = path.resolve("big.txt")
// const readPath = path.resolve("past.txt")

// pipeline(
//     fs.createReadStream(writePath, { encoding: 'utf8' }),
//     zlib.createGzip(),
//     fs.createWriteStream(readPath, { encoding: 'utf8' }),
//     (err) => {
//         if (err) {
//             console.log("Error in pipe", err);

//         }
//         else {
//             console.log("pipe sucsess");

//         }
//     }
// )

//Part Two
const path = require('node:path');
const fs = require('node:fs');
const http = require('node:http');
const url = require("url");

const filePath = path.resolve("file.json");
const port = 3000;

http.createServer((req, res) => {

    const parsedUrl = url.parse(req.url);
    const pathParts = parsedUrl.pathname.split("/").filter(Boolean);
    //Q1
    if (url === "/signup" && req.method === "POST") {

        let body = '';

        req.on("data", chunk => {
            body += chunk;
        });

        req.on("end", () => {
            const newUser = JSON.parse(body);

            fs.readFile(filePath, "utf8", (err, data) => {
                let users = {};

                if (!err && data) {
                    users = JSON.parse(data);
                }

                const checkUserExist = Object.values(users).some(
                    user => user.name === newUser.name
                );

                if (checkUserExist) {
                    res.writeHead(409, { 'Content-Type': 'application/json' });
                    return res.end(JSON.stringify({
                        message: 'Username already exists'
                    }));
                }
                const newId = Date.now();

                users[newId] = {
                    email: newUser.email,
                    password: newUser.password,
                    name: newUser.name,
                    age: newUser.age
                };

                fs.writeFile(filePath, JSON.stringify(users), () => {
                    res.writeHead(201, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({
                        message: 'User created successfully',
                        id: newId
                    }));
                });
            });
        });

    }
    //Q2
    else if (req.method === "PATCH" && pathParts[0] === "user") {

        const id = pathParts[1];
        let body = "";

        req.on("data", chunk => {
            body += chunk;
        });

        req.on("end", () => {
            const updatedData = JSON.parse(body);

            fs.readFile(filePath, "utf8", (err, data) => {
                if (!data) {
                    res.end(JSON.stringify({ message: "No users" }));
                    return;
                }

                let users = JSON.parse(data);

                if (!users[id]) {
                    res.end(JSON.stringify({ message: "User not found" }));
                    return;
                }

                if (updatedData.name) users[id].name = updatedData.name;
                if (updatedData.email) users[id].email = updatedData.email;
                if (updatedData.age) users[id].age = updatedData.age;

                fs.writeFile(filePath, JSON.stringify(users), () => {
                    res.end(JSON.stringify({ message: "User updated" }));
                });
            });
        });
    }
    //Q3
    else if (req.method === "DELETE" && pathParts[0] === "user") {

        const id = pathParts[1];



        fs.readFile(filePath, "utf8", (err, data) => {
            let users = JSON.parse(data);

            if (!users[id]) {
                return res.end(JSON.stringify({ message: "User not found" }));
            }

            delete users[id];

            fs.writeFile(filePath, JSON.stringify(users), () => {
                res.end(JSON.stringify({ message: "User deleted" }));
            });
        });
    }
    //Q4
    else if (req.method === "GET" && parsedUrl.pathname === "/user") {

        fs.readFile(filePath, "utf8", (err, data) => {
            let users = JSON.parse(data);
            return res.end(JSON.stringify(users))
        })
    }
    //Q5
    else if (req.method === "GET" && pathParts[0] === "user") {
        const id = Number(pathParts[1]);
        fs.readFile(filePath, "utf8", (err, data) => {
            let users = JSON.parse(data);

            if (!users[id]) {
                return res.end(JSON.stringify({ message: "User not found" }));
            }

            return res.end(JSON.stringify(users[id]));
        })
    }

    else {
        res.end(JSON.stringify({ message: "Not Found" }));
    }

}).listen(3000, () => {
    console.log("Server running on port 3000");
});



// Part3 :Node Internals
// 1. What is the Node.js Event Loop?

// The Event Loop is what allows Node.js to run many tasks without stopping the program. It keeps checking if there is any finished task and runs it when the main code is free.

// 2. What is Libuv and what is its role in Node.js?

// Libuv is a library used by Node.js to handle background tasks. It manages the event loop and helps Node.js deal with files, timers, and network operations.

// 3. How does Node.js handle asynchronous operations?

// When Node.js runs an async task, it sends it to Libuv. Libuv handles it in the background, and when it finishes, the callback is executed by the event loop.

// 4. Difference between Call Stack, Event Queue, and Event Loop?

// The Call Stack runs the code.
// The Event Queue holds finished tasks waiting to run.
// The Event Loop moves tasks from the queue to the stack when it is empty.

// 5. What is the Node.js Thread Pool and how can we set its size?

// The thread pool is a group of threads used by Node.js for heavy tasks like file system work. The default size is 4 threads, and it can be changed using UV_THREADPOOL_SIZE.

// 6. Blocking vs Non-Blocking code in Node.js

// Blocking code stops everything until it finishes.
// Non-blocking code allows Node.js to continue running while waiting for the result.