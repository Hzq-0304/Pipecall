import { Download, Hammer, PanelRight } from "lucide-react";
import { Sidebar } from "../components/Sidebar";

const basicYamlPreview = `task:
  name: basic_comm

variables:
  - type: string
    name: S
  - type: string
    name: T
  - type: int
    name: X
  - type: int
    name: ans

roles:
  - name: Alice
    signature: "int Alice(string S)"
    return:
      type: int
      name: X

  - name: Bob
    signature: "int Bob(string T, int X)"
    return:
      type: int
      name: ans

main_flow:
  - type: read_input
    code: |
      cin >> S >> T;
  - type: run_role
    role: Alice
    args: [S]
    result: X
  - type: run_role
    role: Bob
    args: [T, X]
    result: ans`;

function showPendingMessage() {
  window.alert("后续接入 CLI 生成器");
}

export function FunctionCommEditorPage() {
  return (
    <div className="editor-page">
      <Sidebar />

      <section className="editor-workspace">
        <div className="editor-toolbar">
          <div>
            <p className="eyebrow">Editor</p>
            <h1>通信题 - 函数式交互 / 函数式通信</h1>
          </div>
          <div className="toolbar-actions">
            <button className="button ghost-button" type="button" onClick={showPendingMessage}>
              <Download size={16} aria-hidden="true" />
              导出 YAML
            </button>
            <button className="button primary-button" type="button" onClick={showPendingMessage}>
              <Hammer size={16} aria-hidden="true" />
              生成 C++
            </button>
          </div>
        </div>

        <div className="editor-body">
          <section className="editor-main-panel">
            <h2>基本信息</h2>
            <div className="placeholder-box">这里将用于编辑 YAML 配置和通信流程。</div>
          </section>

          <aside className="preview-pane" aria-label="YAML preview">
            <div className="preview-title">
              <PanelRight size={17} aria-hidden="true" />
              <span>生成预览</span>
            </div>
            <pre className="code-preview" aria-label="basic.yaml preview">
              <code>{basicYamlPreview}</code>
            </pre>
          </aside>
        </div>
      </section>
    </div>
  );
}
