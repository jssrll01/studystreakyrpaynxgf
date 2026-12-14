export function Skeleton({ w = '100%', h = 16, r, circle = false, className = '', style }) {
  return (
    <div
      className={`skel${circle ? ' skel-circle' : ''} ${className}`}
      style={{ width: w, height: h, ...(r !== undefined ? { borderRadius: r } : null), ...style }}
      aria-hidden="true"
    />
  );
}

const Row = () => (
  <div className="skel-card" style={{ flexDirection: 'row', alignItems: 'center' }}>
    <Skeleton w={40} h={40} circle />
    <div className="stack gap-2" style={{ flex: 1 }}>
      <Skeleton w="55%" h={14} />
      <Skeleton w="35%" h={12} />
    </div>
    <Skeleton w={48} h={16} />
  </div>
);

const StatCard = () => (
  <div className="skel-card">
    <Skeleton w="50%" h={12} />
    <Skeleton w="70%" h={26} />
  </div>
);

const BODY = {
  home: () => (
    <>
      <div className="skel-card" style={{ alignItems: 'center' }}>
        <Skeleton w={168} h={168} circle />
        <Skeleton w="40%" h={14} />
      </div>
      <div className="grid-2"><StatCard /><StatCard /></div>
      <Row /><Row /><Row />
    </>
  ),
  timer: () => (
    <>
      <Skeleton h={48} r={14} />
      <div className="row center" style={{ padding: '16px 0' }}><Skeleton w={260} h={260} circle /></div>
      <div className="row gap-3"><Skeleton h={56} r={20} /><Skeleton h={56} r={20} /></div>
      <Skeleton h={48} r={14} />
    </>
  ),
  list: () => (
    <>
      <Skeleton h={48} r={14} />
      <div className="row gap-2"><Skeleton w={80} h={36} r={999} /><Skeleton w={96} h={36} r={999} /><Skeleton w={72} h={36} r={999} /></div>
      <Row /><Row /><Row /><Row /><Row />
    </>
  ),
  stats: () => (
    <>
      <Skeleton h={48} r={14} />
      <div className="skel-card"><Skeleton w="40%" h={14} /><Skeleton h={180} /></div>
      <div className="grid-2"><StatCard /><StatCard /><StatCard /><StatCard /></div>
    </>
  ),
  grid: () => (
    <>
      <Skeleton h={48} r={14} />
      <div className="grid-3">{Array.from({ length: 9 }, (_, i) => <Skeleton key={i} h={112} r={20} />)}</div>
    </>
  ),
  form: () => (
    <div className="skel-card">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="row between" style={{ padding: '8px 0' }}>
          <div className="stack gap-2" style={{ flex: 1 }}><Skeleton w="45%" h={14} /><Skeleton w="65%" h={11} /></div>
          <Skeleton w={52} h={32} r={999} />
        </div>
      ))}
    </div>
  ),
};

export default function PageSkeleton({ variant = 'home' }) {
  const Body = BODY[variant] || BODY.home;
  return (
    <div className="page" aria-busy="true" aria-label="Loading">
      <div className="row between">
        <div className="stack gap-2" style={{ flex: 1 }}>
          <Skeleton w={110} h={12} />
          <Skeleton w="60%" h={28} />
        </div>
        <Skeleton w={44} h={44} circle />
      </div>
      <Body />
    </div>
  );
}
