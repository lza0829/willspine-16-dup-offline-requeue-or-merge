import React, { useEffect, useState } from "react";
import { api } from "../api";
import { formatResult } from "../format";

export default function Policy() {
  const [pol, setPol] = useState(null);
  const [ttl, setTtl] = useState(300);
  const [auto, setAuto] = useState("是");
  const [voidR, setVoidR] = useState("否");
  const [freeze, setFreeze] = useState("否");
  const [repeat, setRepeat] = useState("再入一笔");
  const [msg, setMsg] = useState("");
  const load = async () => {
    const p = await api.policy();
    setPol(p);
    setTtl(p.ttl_sec);
    setAuto(p.auto_fire);
    setVoidR(p.void_on_reconnect);
    setFreeze(p.freeze);
    setRepeat(p.repeat_mode || "再入一笔");
  };
  useEffect(() => { load().catch(console.error); }, []);
  const save = async () => {
    setMsg(formatResult(await api.setPolicy({
      TTL秒: ttl, 自动投递: auto, 重连作废: voidR, 冻结: freeze, 复离增减听法: repeat,
    })));
    await load();
  };
  return (
    <div>
      <h1>规钉页</h1>
      <p className="lead">遗嘱 TTL、异常是否自动投递、重连是否作废、全局冻结。半投途会把当时快照钉住。</p>
      <div className="row">
        <label>TTL秒<input type="number" value={ttl} onChange={(e) => setTtl(+e.target.value || 0)} /></label>
        <label>自动投递
          <select value={auto} onChange={(e) => setAuto(e.target.value)}>
            <option value="是">是</option><option value="否">否</option>
          </select>
        </label>
        <label>重连作废
          <select value={voidR} onChange={(e) => setVoidR(e.target.value)}>
            <option value="否">否</option><option value="是">是</option>
          </select>
        </label>
        <label>冻结
          <select value={freeze} onChange={(e) => setFreeze(e.target.value)}>
            <option value="否">否</option><option value="是">是</option>
          </select>
        </label>
        <label>复离增减听法
          <select value={repeat} onChange={(e) => setRepeat(e.target.value)}>
            <option value="再入一笔">再入一笔（加一）</option>
            <option value="合并不增笔">合并不增笔（不变）</option>
          </select>
        </label>
        <button onClick={save}>保存</button>
        <button className="secondary" onClick={load}>刷新</button>
      </div>
      {pol && (
        <div className="kpi">
          <div className="cell"><div className="n">{pol.ttl_sec}</div><div className="l">TTL秒</div></div>
          <div className="cell"><div className="n">{pol.auto_fire}</div><div className="l">自动投递</div></div>
          <div className="cell"><div className="n">{pol.void_on_reconnect}</div><div className="l">重连作废</div></div>
          <div className="cell"><div className="n">{pol.freeze}</div><div className="l">冻结</div></div>
          <div className="cell"><div className="n" style={{ fontSize: 16 }}>{pol.repeat_mode || "再入一笔"}</div><div className="l">复离增减听法</div></div>
        </div>
      )}
      {msg && <div className="msg">{msg}</div>}
    </div>
  );
}
