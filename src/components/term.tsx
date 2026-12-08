interface TermProps {
	def: string;
	children: React.ReactNode;
}

export function Term({ def, children }: TermProps): React.JSX.Element {
	return (
		<span className="term" data-def={def}>
			{children}
		</span>
	);
}
