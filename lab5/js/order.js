class Order {
    constructor(formData) {
        this.name = formData.get("name").trim();
        this.email = formData.get("email").trim();
        this.description = formData.get("description").trim();
        this.consent = formData.get("consent") === "yes";
    }

    printToConsole() {
        console.log([
            "Заявка на украшение",
            `Имя: ${this.name}`,
            `Почта: ${this.email}`,
            `Описание: ${this.description}`,
            `Согласие: ${this.consent ? "да" : "нет"}`
        ].join("\n"));
    }
}

const orderForm = document.querySelector("#order-form");
const orderStatus = document.querySelector("#order-status");
const submitButton = orderForm.querySelector("button");
const orderFields = orderForm.querySelectorAll("input, textarea");
const requiredHints = {
    name: "Введите имя.",
    email: "Введите электронную почту.",
    description: "Опишите украшение.",
    consent: "Подтвердите согласие на обработку данных."
};

function showFieldHint(field, message) {
    const hint = document.getElementById(field.getAttribute("aria-describedby"));
    hint.textContent = message;
    field.setAttribute("aria-invalid", message ? "true" : "false");
}

function validateField(field) {
    let message = "";

    if (field.validity.valueMissing || !field.value.trim()) {
        message = requiredHints[field.name];
    } else if (field.validity.typeMismatch) {
        message = "Введите адрес в формате name@example.ru.";
    } else if (field.validity.tooLong) {
        message = `Максимальная длина — ${field.maxLength} символов.`;
    }

    showFieldHint(field, message);
    return message === "";
}

for (const field of orderFields) {
    const eventName = field.type === "checkbox" ? "change" : "input";
    field.addEventListener(eventName, () => validateField(field));
}

orderForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (submitButton.disabled) {
        return;
    }

    let firstInvalidField;
    for (const field of orderFields) {
        if (!validateField(field) && !firstInvalidField) {
            firstInvalidField = field;
        }
    }
    if (firstInvalidField) {
        orderStatus.textContent = "";
        firstInvalidField.focus();
        return;
    }

    const order = new Order(new FormData(orderForm));
    order.printToConsole();
    submitButton.disabled = true;
    orderStatus.textContent = "Отправляем заявку…";

    try {
        const response = await fetch(orderForm.action, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(order)
        });

        if (!response.ok) {
            orderStatus.textContent = `Не удалось отправить заявку. Код ответа: ${response.status}.`;
            return;
        }

        orderForm.reset();
        orderStatus.textContent = "Сервер принял заявку.";
    } catch {
        orderStatus.textContent = "Не удалось связаться с сервером. Проверьте, что он запущен.";
    } finally {
        submitButton.disabled = false;
    }
});
