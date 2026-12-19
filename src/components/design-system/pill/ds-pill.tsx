import styleClasses from './ds-pill.module.css';

export default function DSPill({ children }: { children: React.ReactNode }): React.JSX.Element {
	return <span className={styleClasses.pill}>{children}</span>;
}
