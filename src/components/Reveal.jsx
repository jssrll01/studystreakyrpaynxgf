export default function Reveal({ i = 0, as: Tag = 'div', className = '', style, children, ...rest }) {
  return <Tag className={`reveal ${className}`} style={{ '--i': i, ...style }} {...rest}>{children}</Tag>;
}
