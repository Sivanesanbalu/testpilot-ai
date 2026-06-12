def execute_plan(test_cases):

    results = []

    for tc in test_cases:

        results.append({
            "id": tc["id"],
            "name": tc["name"],
            "status": "READY"
        })

    return results