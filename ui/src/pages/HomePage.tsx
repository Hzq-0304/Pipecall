import { FilePlus2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

export function HomePage() {
  const navigate = useNavigate();

  return (
    <section className="home-page page-content">
      <div className="home-panel">
        <p className="eyebrow">OI Communication Grader Toolkit</p>
        <h1>PipeCall</h1>
        <p className="home-description">把管道通信封装成像函数调用一样使用的通信题 Grader 编写器。</p>
        <button className="button primary-button" type="button" onClick={() => navigate("/new")}>
          <FilePlus2 size={18} aria-hidden="true" />
          新建文件
        </button>
      </div>
    </section>
  );
}
