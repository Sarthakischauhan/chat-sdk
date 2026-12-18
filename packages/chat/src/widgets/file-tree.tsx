"use client";
import { useState } from "react";
import { ChevronRight, FileCode2, Folder, FolderOpen } from "lucide-react";
import type { FileTreeNode, FileTreeWidgetProps } from "./types";

const STATUS_LETTER: Record<string, string> = {
  added: "A",
  modified: "M",
  deleted: "D",
  untracked: "U",
};

function TreeItem({
  node,
  depth,
  defaultExpandedDepth,
  selectedPath,
  onSelectFile,
}: {
  node: FileTreeNode;
  depth: number;
  defaultExpandedDepth: number;
  selectedPath?: string;
  onSelectFile?: (node: FileTreeNode) => void;
}) {
  const [open, setOpen] = useState(depth < defaultExpandedDepth);
  const isDir = node.kind === "directory";
  const selected = selectedPath === node.path;

  return (
    <li className="chat-filetree-node" role="treeitem" aria-expanded={isDir ? open : undefined} aria-selected={selected}>
      <button
        type="button"
        className="chat-filetree-row"
        data-selected={selected || undefined}
        style={{ paddingLeft: `${depth * 14 + 8}px` }}
        onClick={() => {
          if (isDir) setOpen((v) => !v);
          else onSelectFile?.(node);
        }}
      >
        <span className="chat-filetree-chevron" data-open={open || undefined} data-hidden={!isDir || undefined} aria-hidden="true">
          <ChevronRight size={12} />
        </span>
        <span className="chat-filetree-icon" aria-hidden="true">
          {isDir ? (open ? <FolderOpen size={14} /> : <Folder size={14} />) : <FileCode2 size={14} />}
        </span>
        <span className="chat-filetree-name">{node.name}</span>
        {node.status ? (
          <span className="chat-filetree-status" data-status={node.status}>
            {STATUS_LETTER[node.status] ?? node.status[0]?.toUpperCase()}
          </span>
        ) : null}
      </button>
      {isDir && open && node.children && node.children.length > 0 ? (
        <ul className="chat-filetree-children" role="group">
          {node.children.map((child) => (
            <TreeItem
              key={child.path}
              node={child}
              depth={depth + 1}
              defaultExpandedDepth={defaultExpandedDepth}
              selectedPath={selectedPath}
              onSelectFile={onSelectFile}
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

export function FileTreeWidget({
  root,
  nodes = [],
  selectedPath,
  onSelectFile,
  defaultExpandedDepth = 2,
  className = "",
}: FileTreeWidgetProps) {
  return (
    <section
      className={["chat-prebuilt chat-filetree-card", className].filter(Boolean).join(" ")}
      aria-label={root ? `Workspace files in ${root}` : "Workspace files"}
    >
      {root ? (
        <header className="chat-filetree-head">
          <Folder size={13} aria-hidden="true" />
          <span>{root}</span>
        </header>
      ) : null}
      {nodes.length > 0 ? (
        <ul className="chat-filetree-list" role="tree">
          {nodes.map((node) => (
            <TreeItem
              key={node.path}
              node={node}
              depth={0}
              defaultExpandedDepth={defaultExpandedDepth}
              selectedPath={selectedPath}
              onSelectFile={onSelectFile}
            />
          ))}
        </ul>
      ) : (
        <p className="chat-widget-empty">No files in workspace.</p>
      )}
    </section>
  );
}
