def analyze_failure(error_message: str):
    error = error_message.lower()

    if "err_name_not_resolved" in error:
        return {
            "root_cause": "DNS Failure",
            "severity": "Critical",
            "recommendation": "Verify domain DNS records"
        }

    if "err_timed_out" in error:
        return {
            "root_cause": "Request Timeout",
            "severity": "High",
            "recommendation": "Target website is not responding"
        }

    if "err_connection_reset" in error:
        return {
            "root_cause": "Connection Reset",
            "severity": "High",
            "recommendation": "Server terminated the connection unexpectedly"
        }

    if "err_connection_closed" in error:
        return {
            "root_cause": "Connection Closed",
            "severity": "High",
            "recommendation": "Verify server availability"
        }

    if "invalid url" in error:
        return {
            "root_cause": "Invalid URL",
            "severity": "High",
            "recommendation": "Provide a valid HTTP/HTTPS URL"
        }

    if "err_connection_refused" in error:
        return {
            "root_cause": "Connection Refused",
            "severity": "Critical",
            "recommendation": "Verify web server availability"
        }

    if "timeout" in error:
        return {
            "root_cause": "Page Load Timeout",
            "severity": "High",
            "recommendation": "Investigate slow response time"
        }

    if "ssl" in error:
        return {
            "root_cause": "SSL Certificate Issue",
            "severity": "Critical",
            "recommendation": "Verify SSL certificate validity"
        }

    return {
        "root_cause": "Unknown Failure",
        "severity": "Medium",
        "recommendation": "Review execution logs"
    }