"use client";
import { useState } from "react";
import {
  Braces,
  ExternalLink,
  FileDiff,
  FileImage,
  FolderTree,
  Globe,
  Layers,
  ListChecks,
  Table,
  X,
} from "lucide-react";
import type { AgentArtifact } from "@sarchauhan/protocol";
import { safeArtifactUrl } from "../../widgets/artifact";
import { ChangesetWidget } from "../../widgets/changeset";
import { FileTreeWidget } from "../../widgets/file-tree";
import { PlanWidget } from "../../widgets/plan";
import type { InspectorData, InspectorTab } from "./types";

function ArtifactKindIcon({ mediaType }: { mediaType?: string }) {
  if (!mediaType) return <Layers size={13} />;
  if (mediaType.includes("html")) return <Globe size={13} />;
  if (mediaType.includes("csv")) return <Table size={13} />;
  if (mediaType.includes("json")) return <Braces size={13} />;
  if (mediaType.startsWith("image/")) return <FileImage size={13} />;
  return <Layers size={13} />;
}

function ArtifactContentPreview({ artifact }: { artifact: AgentArtifact }) {
  const safeUrl = safeArtifactUrl(artifact.url);
  const mime = artifact.mediaType.toLowerCase();

  if (mime.startsWith("image/") && safeUrl) {
    return (
      <div className="chat-ws-artifact-image">
        <img src={safeUrl} alt={artifact.filename} />
      </div>
    );
  }
  if (mime.includes("html") && safeUrl) {
    return (
      <iframe
        className="chat-ws-artifact-frame"
        sandbox="allow-scripts"
        referrerPolicy="no-referrer"
        src={safeUrl}
        title={artifact.filename}
      />
    );
  }
  if (artifact.content) {
    return <pre className="chat-ws-artifact-code">{artifact.content}</pre>;
  }
  return <p className="chat-widget-empty">Open artifact to view full content.</p>;
}

export function InspectorPanel({
  open,
  onClose,
  data,
  activeTab: controlledTab,
  onTabChange,
}: {
  open: boolean;
  onClose: () => void;
  data?: InspectorData;
  activeTab?: InspectorTab;
  onTabChange?: (tab: InspectorTab) => void;
}) {
  const [internalTab, setInternalTab] = useState<InspectorTab>("changes");
  const [selectedArtifactId, setSelectedArtifactId] = useState<string>("");
  const tab = controlledTab ?? internalTab;
  const setTab = (next: InspectorTab) => {
    setInternalTab(next);
    onTabChange?.(next);
  };

  if (!open) return null;

  const artifacts = data?.artifacts ?? [];
  const changes = data?.changes ?? [];
  const plan = data?.plan ?? [];
  const files = data?.files ?? [];

  const activeArtifact =
    artifacts.find((item) => item.id === selectedArtifactId) ?? artifacts[0];
  const activeArtifactUrl = activeArtifact ? safeArtifactUrl(activeArtifact.url) : undefined;

  const tabs: Array<{ id: InspectorTab; label: string; icon: typeof Layers; count: number }> = [
    { id: "changes", label: "Changes", icon: FileDiff, count: changes.length },
    { id: "plan", label: "Plan", icon: ListChecks, count: plan.length },
    { id: "artifacts", label: "Artifacts", icon: Layers, count: artifacts.length },
    { id: "files", label: "Files", icon: FolderTree, count: files.length },
  ];

  return (
    <aside className="chat-ws-inspector" aria-label="Workspace inspector">
      <header className="chat-ws-inspector-head">
        <div className="chat-ws-inspector-tabs" role="tablist" aria-label="Inspector sections">
          {tabs.map(({ id, label, icon: Icon, count }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              data-active={tab === id || undefined}
              onClick={() => setTab(id)}
            >
              <Icon size={13} aria-hidden="true" />
              <span>{label}</span>
              {count > 0 ? <span className="chat-ws-inspector-count">{count}</span> : null}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="chat-ws-icon-btn"
          aria-label="Close inspector"
          onClick={onClose}
        >
          <X size={15} />
        </button>
      </header>

      <div className="chat-ws-inspector-body">
        {tab === "changes" ? (
          changes.length > 0 ? (
            <ChangesetWidget files={changes} defaultOpen />
          ) : (
            <p className="chat-ws-inspector-empty">No file edits in this session yet.</p>
          )
        ) : null}

        {tab === "plan" ? (
          plan.length > 0 ? (
            <PlanWidget steps={plan} defaultOpen />
          ) : (
            <p className="chat-ws-inspector-empty">No active execution plan.</p>
          )
        ) : null}

        {tab === "files" ? (
          files.length > 0 ? (
            <FileTreeWidget root={data?.root} nodes={files} />
          ) : (
            <p className="chat-ws-inspector-empty">Workspace files will appear here.</p>
          )
        ) : null}

        {tab === "artifacts" ? (
          artifacts.length > 0 ? (
            <div className="chat-ws-artifacts-wrap">
              <ul className="chat-ws-artifacts-list">
                {artifacts.map((artifact) => (
                  <li key={artifact.id}>
                    <button
                      type="button"
                      data-active={artifact.id === activeArtifact?.id || undefined}
                      onClick={() => setSelectedArtifactId(artifact.id)}
                    >
                      <ArtifactKindIcon mediaType={artifact.mediaType} />
                      <span className="chat-ws-artifact-name">{artifact.filename}</span>
                    </button>
                  </li>
                ))}
              </ul>
              {activeArtifact ? (
                <div className="chat-ws-artifact-preview">
                  {activeArtifactUrl ? (
                    <a
                      className="chat-ws-artifact-open"
                      href={activeArtifactUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Open {activeArtifact.filename} <ExternalLink size={11} aria-hidden="true" />
                    </a>
                  ) : null}
                  <ArtifactContentPreview artifact={activeArtifact} />
                </div>
              ) : null}
            </div>
          ) : (
            <p className="chat-ws-inspector-empty">
              No artifacts yet. HTML, CSV, JSON, and image outputs appear here.
            </p>
          )
        ) : null}
      </div>
    </aside>
  );
}
