"use client";

import { useState, useEffect } from "react";
import { ChevronRight, Check } from "lucide-react";
import { TreeNode } from "@/lib/types";
import { NodeIcon } from "./node-icon";
import { cn } from "@/lib/utils";

interface TreeItemProps {
  node: TreeNode;
  depth: number;
  selectedId: string | null;
  onSelect: (node: TreeNode) => void;
  searchMatches: Set<string> | null;
  expandedBySearch: Set<string> | null;
  gjelderId: Set<string>;
  filterGjelder: boolean;
  expandAll: boolean;
}

export function TreeItem({
  node,
  depth,
  selectedId,
  onSelect,
  searchMatches,
  expandedBySearch,
  gjelderId,
  filterGjelder,
  expandAll,
}: TreeItemProps) {
  const hasChildren = node.children.length > 0;
  const isSelected = node.id === selectedId;
  const isMatch = searchMatches?.has(node.id) ?? false;
  const isAncestorOfMatch = expandedBySearch?.has(node.id) ?? false;
  const gjelder = gjelderId.has(node.id);
  const hasGjelderChild = hasChildren && hasGjelderDescendant(node, gjelderId);

  // Auto-expand when search matches a descendant
  const [isOpen, setIsOpen] = useState(depth < 1);

  useEffect(() => {
    if (expandedBySearch && isAncestorOfMatch) {
      setIsOpen(true);
    }
  }, [expandedBySearch, isAncestorOfMatch]);

  const effectiveOpen = expandAll || isOpen;

  // When searching, hide non-matching subtrees
  if (searchMatches && !isMatch && !isAncestorOfMatch) {
    return null;
  }

  // When filtering by "gjelder meg", hide nodes that don't apply
  if (filterGjelder && !gjelder && !hasGjelderChild) {
    return null;
  }

  return (
    <div>
      <button
        onClick={() => {
          onSelect(node);
          if (hasChildren) setIsOpen(!isOpen);
        }}
        className={cn(
          "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors hover:bg-accent group",
          isSelected && "bg-accent font-medium",
          searchMatches && isMatch && "bg-yellow-50 dark:bg-yellow-950"
        )}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
      >
        {hasChildren ? (
          <ChevronRight
            className={cn(
              "h-4 w-4 shrink-0 text-muted-foreground transition-transform",
              effectiveOpen && "rotate-90"
            )}
          />
        ) : (
          <span className="h-4 w-4 shrink-0" />
        )}
        <NodeIcon type={node.type} />
        <span className="truncate flex-1">{node.navn}</span>
        {(gjelder || hasGjelderChild) && (
          <Check className={cn(
            "h-3.5 w-3.5 shrink-0",
            gjelder ? "text-emerald-500" : "text-emerald-300"
          )} />
        )}
      </button>
      {effectiveOpen && hasChildren && (
        <div>
          {node.children.map((child) => (
            <TreeItem
              key={child.id}
              node={child}
              depth={depth + 1}
              selectedId={selectedId}
              onSelect={onSelect}
              searchMatches={searchMatches}
              expandedBySearch={expandedBySearch}
              gjelderId={gjelderId}
              filterGjelder={filterGjelder}
              expandAll={expandAll}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function hasGjelderDescendant(node: TreeNode, gjelderId: Set<string>): boolean {
  for (const child of node.children) {
    if (gjelderId.has(child.id)) return true;
    if (hasGjelderDescendant(child, gjelderId)) return true;
  }
  return false;
}
