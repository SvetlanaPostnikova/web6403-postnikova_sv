const linksRows = document.querySelector("#links-rows");
const linksStatus = document.querySelector("#links-status");
const linksUrl = "http://127.0.0.1:8000/links";

async function loadLinks() {
    try {
        const response = await fetch(linksUrl, { cache: "no-store" });
        if (!response.ok) {
            throw new Error(`Код ответа: ${response.status}.`);
        }

        const result = await response.json();
        const rows = result.data.map((item) => {
            const row = document.createElement("tr");
            row.insertCell().textContent = item.title;
            row.insertCell().textContent = item.description;

            const link = document.createElement("a");
            link.href = item.url;
            link.target = "_blank";
            link.rel = "noopener";
            link.textContent = "Открыть";
            row.insertCell().append(link);
            return row;
        });

        linksRows.replaceChildren(...rows);
        linksStatus.textContent = "";
    } catch (error) {
        console.error("Ошибка загрузки ссылок", error);
        linksStatus.textContent = "Не удалось загрузить ссылки. Повторим запрос через пять минут.";
    }
}

loadLinks();
setInterval(loadLinks, 5 * 60 * 1000);
