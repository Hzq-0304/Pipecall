const editorSections = ["基本信息", "自定义类型", "变量", "角色函数", "主流程", "生成预览"];

export function Sidebar() {
  return (
    <aside className="sidebar" aria-label="Editor sections">
      <div className="sidebar-title">配置</div>
      <nav className="sidebar-nav">
        {editorSections.map((section, index) => (
          <button
            className={`sidebar-link${index === 0 ? " is-active" : ""}`}
            key={section}
            type="button"
          >
            {section}
          </button>
        ))}
      </nav>
    </aside>
  );
}
