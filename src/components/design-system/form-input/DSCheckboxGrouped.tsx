import styles from './ds-checkbox-group.module.css';

export function DSCheckboxGrouped({
	groups,
	value,
	onChange,
}: {
	groups: Array<{ label: string; options: Array<{ value: string; label: string }> }>;
	value: string[];
	onChange: (value: string[]) => void;
}): React.ReactNode {
	return (
		<div className={styles['ds-checkbox-grouped']}>
			{groups.map(group => {
				const groupValues = group.options.map(o => o.value);
				const selectedCount = groupValues.filter(v => value.includes(v)).length;
				const allSelected = selectedCount === groupValues.length;
				const someSelected = selectedCount > 0 && !allSelected;

				return (
					<div key={group.label} className={styles['ds-checkbox-grouped-section']}>
						<label className={styles['ds-checkbox-grouped-header']}>
							<input
								type="checkbox"
								checked={allSelected}
								ref={(el: HTMLInputElement | null) => {
									if (el) el.indeterminate = someSelected;
								}}
								onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
									if (e.target.checked) {
										onChange([...value.filter(v => !groupValues.includes(v)), ...groupValues]);
									} else {
										onChange(value.filter(v => !groupValues.includes(v)));
									}
								}}
							/>
							{group.label}
						</label>
						<div className={styles['ds-checkbox-group']}>
							{group.options.map(option => (
								<label key={option.value} className={styles['ds-checkbox-group-item']}>
									<input
										type="checkbox"
										checked={value.includes(option.value)}
										value={option.value}
										onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
											if (e.target.checked) {
												onChange([...value, option.value]);
											} else {
												onChange(value.filter(v => v !== option.value));
											}
										}}
									/>
									{option.label}
								</label>
							))}
						</div>
					</div>
				);
			})}
		</div>
	);
}
