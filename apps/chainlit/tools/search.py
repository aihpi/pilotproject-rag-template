"""``search`` — semantic top-k retrieval (the original single tool).

Back-compat: its OpenAI function name and descriptions come from the existing
``config.tool`` block, and its payload shape stays ``{query, context, citations}``
so nothing downstream changes for search-only instances.
"""

from __future__ import annotations

from typing import TYPE_CHECKING, Any

from tools import register_tool
from tools.base import ToolContext, ToolResult, clamp_top_k

if TYPE_CHECKING:
    from config.schema import RagConfig


def _schema(cfg: "RagConfig") -> dict[str, Any]:
    tool = cfg.tool
    de = (cfg.language or "en").lower().startswith("de")
    document_desc = (
        "Optionale Liste exakter source_file-Werte, um die Suche auf diese Dokumente "
        "einzuschränken. Mehrere Dokumente gehören in einen Aufruf. Die top_k Treffer "
        "gelten für alle zusammen, ein Dokument kann also leer ausgehen."
        if de
        else "Optional list of exact source_file values to scope the search to these "
        "documents. Pass several documents in one call. The top_k results are shared "
        "across them, so a document may get none."
    )
    return {
        "type": "function",
        "function": {
            "name": tool.name,
            "description": tool.description,
            "parameters": {
                "type": "object",
                "properties": {
                    "query": {"type": "string", "description": tool.query_param_description},
                    "top_k": {
                        "type": "integer",
                        "description": tool.top_k_param_description,
                        "default": cfg.retrieval.top_k,
                    },
                    "document": {
                        "type": "array",
                        "items": {"type": "string"},
                        "description": document_desc,
                    },
                },
                "required": ["query"],
            },
        },
    }


@register_tool("search", build_schema=_schema)
async def _search(args: dict[str, Any], ctx: ToolContext) -> ToolResult:
    from rag_tool import render_context, retrieve

    query = str(args.get("query") or ctx.query_fallback or "")
    top_k = clamp_top_k(args.get("top_k"), ctx.default_top_k, ctx.max_top_k)
    filters = dict(ctx.filters)
    # The model chose `document`, so it rides as a soft filter: if none of the names it
    # wrote matches, retrieve() retries without it and keeps the profile's scope. A
    # list becomes MatchAny, a single string (older models) MatchValue.
    # (Applies iff source_file is filterable.)
    document = args.get("document")
    # MatchAny and MatchValue raise on None, a dict or a float, and nothing above the
    # handler catches it: keep only file names.
    if isinstance(document, list):
        document = [name for name in document if isinstance(name, str) and name]
    elif not isinstance(document, str):
        document = None
    soft = {"source_file": document} if document else None
    results = await retrieve(
        query, top_k, filters=filters, soft_filters=soft, collection=ctx.collection
    )
    context, cites, kept = render_context(results)
    payload = {"query": query, "context": context, "citations": cites}
    # `kept`, not `results`: the citation panel and the aggregation must describe
    # the same chunks the model was actually given.
    return ToolResult(payload=payload, results=kept)
