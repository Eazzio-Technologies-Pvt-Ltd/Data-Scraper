import os
from groq import Groq
from ai.summary import compute_stats

MAX_CONTEXT_RESULTS = 40
MAX_HISTORY_MESSAGES = 12


def _format_results_context(results: list, keyword: str, location: str) -> str:
    if not results:
        return "No business results are currently loaded in the workspace."

    stats = compute_stats(results, keyword, location)
    cities_str = ", ".join(stats["cities"]) if stats and stats["cities"] else "N/A"
    types_str = ", ".join(stats["types"]) if stats and stats["types"] else "N/A"
    avg_str = str(stats["avg_rating"]) if stats and stats["avg_rating"] is not None else "N/A"

    def _get(r, field):
        if isinstance(r, dict):
            return r.get(field)
        return getattr(r, field, None)

    lines = [
        f'Search query: "{keyword}" in "{location}"',
        f"Total results: {stats['total']}",
        f"Cities covered (sample): {cities_str}",
        f"Business types (sample): {types_str}",
        f"With phone number: {stats['with_phone']}",
        f"With website: {stats['with_website']}",
        f"Average rating: {avg_str}",
        "",
        f"Business records (showing up to {min(len(results), MAX_CONTEXT_RESULTS)} of {len(results)}):",
    ]

    for idx, item in enumerate(results[:MAX_CONTEXT_RESULTS], start=1):
        name = _get(item, "name") or "Unknown"
        city = _get(item, "city") or "N/A"
        btype = _get(item, "type") or "N/A"
        rating = _get(item, "rating")
        rating_str = str(rating) if rating is not None else "N/A"
        phone = _get(item, "phone") or "N/A"
        website = _get(item, "website") or "N/A"
        address = _get(item, "address") or "N/A"
        lines.append(
            f"{idx}. {name} | City: {city} | Type: {btype} | Rating: {rating_str} | Phone: {phone} | Website: {website} | Address: {address}"
        )

    return "\n".join(lines)


def generate_chat_reply(
    messages: list,
    results: list,
    keyword: str = "",
    location: str = "",
) -> str:
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise RuntimeError("GROQ_API_KEY is not configured on the backend.")

    dataset_context = _format_results_context(results, keyword, location)
    system_prompt = (
        "You are BizScraper AI, a concise and helpful business data analyst inside the BizScraper Pro workspace.\n"
        "Answer the user's questions using ONLY the workspace search results and statistics provided below.\n"
        "If a requested detail is not present in the dataset, state that clearly instead of guessing or fabricating data.\n"
        "Keep answers clear, accurate, and practical (use short bullet points or brief paragraphs when helpful).\n\n"
        f"{dataset_context}"
    )

    groq_messages = [{"role": "system", "content": system_prompt}]
    for msg in messages[-MAX_HISTORY_MESSAGES:]:
        sender = msg.get("sender") if isinstance(msg, dict) else getattr(msg, "sender", None)
        content = msg.get("content") if isinstance(msg, dict) else getattr(msg, "content", "")
        if not content or not str(content).strip():
            continue
        role = "user" if sender == "user" else "assistant"
        groq_messages.append({"role": role, "content": str(content).strip()})

    client = Groq(api_key=api_key)
    response = client.chat.completions.create(
        model="qwen/qwen3.8-27b",
        max_tokens=500,
        temperature=0.4,
        messages=groq_messages,
    )

    reply = response.choices[0].message.content
    if not reply or not reply.strip():
        raise RuntimeError("AI model returned an empty response.")

    return reply.strip()
