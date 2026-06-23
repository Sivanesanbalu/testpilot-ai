class FlowDiscoveryAgent:

    async def discover(
        self,
        metadata,
        analysis=None
    ):
        analysis = analysis or {}

        journeys = analysis.get(
            "main_user_journeys",
            []
        )

        if journeys:
            return journeys

        flow_names = analysis.get(
            "critical_flows",
            []
        )

        if not flow_names:
            flow_names = self._infer_flows(
                metadata
            )

        return [
            self._build_journey(flow)
            for flow in flow_names
        ]

    def _infer_flows(
        self,
        metadata
    ):
        text = " ".join(
            [
                metadata.get("title", ""),
                " ".join(metadata.get("headings", [])),
                " ".join(
                    item.get("text", "")
                    for item in metadata.get("links", [])
                ),
                " ".join(
                    item.get("text", "")
                    for item in metadata.get("buttons", [])
                ),
                " ".join(
                    item.get("placeholder", "")
                    for item in metadata.get("inputs", [])
                ),
            ]
        ).lower()

        flows = []

        if any(
            keyword in text
            for keyword in [
                "sign in",
                "login",
                "log in",
                "account",
            ]
        ):
            flows.append("Login")

        if any(
            keyword in text
            for keyword in [
                "search",
                "find",
            ]
        ):
            flows.append("Search")

        if any(
            keyword in text
            for keyword in [
                "cart",
                "basket",
                "checkout",
                "buy now",
                "add to cart",
            ]
        ):
            flows.extend(
                [
                    "Add To Cart",
                    "Checkout",
                ]
            )

        if any(
            keyword in text
            for keyword in [
                "contact",
                "support",
                "demo",
                "book",
            ]
        ):
            flows.append("Contact / Lead Form")

        if not flows:
            flows = [
                "Landing Page Navigation",
                "Primary CTA",
            ]

        return list(dict.fromkeys(flows))

    def _build_journey(
        self,
        flow
    ):
        flow_key = flow.lower()

        if "checkout" in flow_key:
            steps = [
                "Home",
                "Search / Browse",
                "Product Detail",
                "Cart",
                "Checkout",
            ]
        elif "cart" in flow_key:
            steps = [
                "Home",
                "Search / Browse",
                "Product Detail",
                "Add To Cart",
                "Cart",
            ]
        elif "search" in flow_key:
            steps = [
                "Home",
                "Search",
                "Results",
                "Result Detail",
            ]
        elif "login" in flow_key:
            steps = [
                "Home",
                "Login",
                "Authenticated Area",
            ]
        elif "contact" in flow_key or "lead" in flow_key:
            steps = [
                "Home",
                "Contact / Demo Form",
                "Submission Confirmation",
            ]
        else:
            steps = [
                "Home",
                flow,
                "Expected Outcome",
            ]

        return {
            "name": flow,
            "steps": steps,
        }
