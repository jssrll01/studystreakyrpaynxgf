export default function Card({ as: Tag = 'div', className = '', flat = false, pad = true, tap = false, children, ...rest }) {
  return (
    <Tag className={`card${flat ? ' card-flat' : ''}${pad ? '' : ' card-nopad'}${tap ? ' card-tap' : ''} ${className}`} {...rest}>
      {children}
    </Tag>
  );
}
