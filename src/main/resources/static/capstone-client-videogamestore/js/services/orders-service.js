class OrdersService
{
    loadOrders()
    {
        templateBuilder.build("orders", {}, "main", async () => {

            const container =
                document.getElementById("orders-list");

            container.textContent = "Loading your orders...";

            try
            {
                const response = await axios.get(
                    `${config.baseUrl}/orders`
                );

                const orders = response.data;

                container.replaceChildren();

                if (orders.length === 0)
                {
                    container.textContent =
                        "You haven't placed any orders yet.";

                    return;
                }

                orders.forEach(order => {
                    container.appendChild(
                        this.createOrderCard(order)
                    );
                });
            }
            catch (error)
            {
                if (error.response?.status === 401)
                {
                    userService.logout();
                    return;
                }

                container.textContent =
                    "Unable to load your order history.";
            }
        });
    }

    createOrderCard(order)
    {
        const card = document.createElement("article");
        card.className = "order-card";

        const header = document.createElement("div");
        header.className = "order-heading";

        const title = document.createElement("h2");
        title.textContent = `Order #${order.orderId}`;

        const date = document.createElement("span");

        date.textContent = new Date(order.date)
            .toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric"
            });

        header.append(title, date);
        card.appendChild(header);

        order.items.forEach(item => {
            card.appendChild(this.createOrderItem(item));
        });

        const footer = document.createElement("div");
        footer.className = "order-footer";

        const address = document.createElement("p");

        address.textContent =
            `${order.address}, ${order.city}, ` +
            `${order.state} ${order.zip}`;

        const total = document.createElement("strong");

        total.textContent =
            `Total: $${Number(order.total).toFixed(2)}`;

        footer.append(address, total);
        card.appendChild(footer);

        return card;
    }

    createOrderItem(item)
    {
        const row = document.createElement("div");
        row.className = "order-item";

        const image = document.createElement("img");

        image.src =
            `images/products/${item.imageUrl || "no-image.jpg"}`;

        image.alt = item.name;

        image.onerror = () => {
            image.onerror = null;
            image.src = "images/products/no-image.jpg";
        };

        const details = document.createElement("div");

        const name = document.createElement("strong");
        name.textContent = item.name;

        const quantity = document.createElement("p");

        quantity.textContent =
            `${item.quantity} × $${Number(item.salesPrice).toFixed(2)}`;

        details.append(name, quantity);

        const total = document.createElement("strong");

        total.textContent =
            `$${Number(item.lineTotal).toFixed(2)}`;

        row.append(image, details, total);

        return row;
    }
}

const ordersService = new OrdersService();