class ShoppingCartService
{
    cart = {
        items: [],
        total: "0.00",
        hasItems: false,
        empty: true
    };

    busy = false;

    updateCartDisplay()
    {
        const badge = document.getElementById("cart-items");

        if (!badge) return;

        badge.textContent = this.cart.items.reduce(
            (total, item) => total + item.quantity,
            0
        );
    }

    setCart(data)
    {
        const items = Object.values(data.items).map(item => ({
            ...item,
            ...item.product,
            imageUrl: item.product.imageUrl || "no-image.jpg",
            lineTotal: Number(item.lineTotal).toFixed(2)
        }));

        this.cart = {
            items: items,
            total: Number(data.total).toFixed(2),
            hasItems: items.length > 0,
            empty: items.length === 0
        };

        this.updateCartDisplay();
    }

    render()
    {
        templateBuilder.build("cart", this.cart, "main");
    }

    async request(method, path, body, showCart = false)
    {
        if (this.busy) return;

        this.busy = true;

        const token = userService.currentUser.token;

        try
        {
            const response = await axios({
                method: method,
                url: config.baseUrl + path,
                data: body
            });

            if (token !== userService.currentUser.token)
                return;

            const data = response.data;

            if (path === "/orders")
            {
                this.setCart({
                    items: {},
                    total: 0
                });

                templateBuilder.append(
                    "message",
                    {
                        message: `Order #${data.orderId} confirmed.`
                    },
                    "errors"
                );
            }
            else
            {
                this.setCart(data);
            }

            if (showCart)
                this.render();
        }
        catch (error)
        {
            if (token !== userService.currentUser.token)
                return;

            if (error.response?.status === 401)
            {
                userService.logout();
                return;
            }

            const message =
                error.response?.data?.message ||
                "Request failed. Please refresh your cart.";

            templateBuilder.append(
                "error",
                { error: message },
                "errors"
            );

            if (showCart)
                this.render();
        }
        finally
        {
            this.busy = false;
        }
    }

    loadCart()
    {
        return this.request("get", "/cart");
    }

    loadCartPage()
    {
        return this.request(
            "get",
            "/cart",
            undefined,
            true
        );
    }

    addToCart(productId)
    {
        return this.request(
            "post",
            `/cart/products/${productId}`
        );
    }

    change(productId, input)
    {
        if (!input.value || !input.checkValidity())
        {
            this.render();
            return;
        }

        return this.request(
            "put",
            `/cart/products/${productId}`,
            {
                quantity: input.valueAsNumber
            },
            true
        );
    }

    clearCart()
    {
        if (confirm("Clear your shopping cart?"))
        {
            return this.request(
                "delete",
                "/cart",
                undefined,
                true
            );
        }
    }

    checkout()
    {
        if (this.cart.empty) return;

        if (confirm(`Place order for $${this.cart.total}?`))
        {
            return this.request(
                "post",
                "/orders",
                undefined,
                true
            );
        }
    }
}

const cartService = new ShoppingCartService();