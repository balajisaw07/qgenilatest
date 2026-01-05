
export const compilerService = {
    /**
     * Get all users with filtering and pagination
     */
    async returnCodeOutput(language, version, code, stdin, args, res) {


        // console.log(language, code);
        if (!language || !code)
            return res.status(400).json({ error: "language and code are required" });

        const resp = await fetch('https://emkc.org/api/v2/piston/runtimes', {
            method: "GET",
            headers: {
                "Content-Type": "application/json"
            }
        })
        const runtimes = await resp.json()

        // const runtimes = response.data;

        // Convert array → lookup object
        const extForLanguage = {};

        runtimes.forEach((item) => {
            // Use main language
            extForLanguage[item.language.toLowerCase()] = item.language;
            // console.log(extForLanguage[item.language.toLowerCase()] );

            // Use aliases
            item.aliases.forEach((alias) => {
                extForLanguage[alias.toLowerCase()] = item.language;
            });
            // console.log(item.aliases);
        });

        const ext = extForLanguage[language.toLowerCase()] || "txt";
        // console.log(`Executing code in language: ${language}, ext: ${ext}`);

        const payload = {
            version:
                runtimes.find(
                    (r) => r.language.toLowerCase() === language.toLowerCase()
                )?.version || "latest",
            language,
            files: [{ name: `Main.${ext}`, content: code }],
            stdin,
            args,
        };

        if (version) payload.version = version;

        // Forward to Piston using Axios
        const piston = await fetch('https://emkc.org/api/v2/piston/execute', {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        })

        // const pistonResp = await axios.post(
        //     "https://emkc.org/api/v2/piston/execute",
        //     payload,
        //     { headers: { "Content-Type": "application/json" } }
        // );

        const pistonResp = await piston.json()
        // console.log(pistonResp)

        // fetch returns parsed JSON directly (no .data wrapper like Axios)
        // console.log(pistonResp.run.output);
        const output = pistonResp.run.output;
        return output

    },

};
