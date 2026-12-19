'use client';
import { CopyIcon, Share1Icon } from '@radix-ui/react-icons';
import { Dialog } from 'radix-ui';
import { useState } from 'react';
import styles from './share-pov-button.module.css';

type ShareViewKey = 'survey' | 'cyoa' | 'character';

const SHARE_VIEWS: { key: ShareViewKey; label: string }[] = [
	{ key: 'survey', label: 'Survey' },
	{ key: 'cyoa', label: 'Adventure' },
	{ key: 'character', label: 'Character' },
];

const BUILDER_TO_SHARE_VIEW: Record<string, ShareViewKey> = {
	survey: 'survey',
	'choose-your-own-adventure': 'cyoa',
	character: 'character',
};

export default function SharePovButton({
	userHandle,
	currentBuilderKey,
	hasTopicContext,
	originUrl,
}: {
	userHandle: string;
	currentBuilderKey: string | null;
	hasTopicContext: boolean;
	originUrl: string;
}): React.ReactNode {
	const defaultView: ShareViewKey =
		currentBuilderKey && BUILDER_TO_SHARE_VIEW[currentBuilderKey]
			? (BUILDER_TO_SHARE_VIEW[currentBuilderKey] as ShareViewKey)
			: 'cyoa';
	const [selectedView, setSelectedView] = useState<ShareViewKey>(defaultView);
	const [copied, setCopied] = useState(false);

	const shareUrl = hasTopicContext ? `${originUrl}/@${userHandle}/${selectedView}` : `${originUrl}/@${userHandle}`;

	function copyLink(): void {
		void navigator.clipboard.writeText(shareUrl).then(() => {
			setCopied(true);
			setTimeout(() => setCopied(false), 2000);
		});
	}

	return (
		<Dialog.Root>
			<Dialog.Trigger asChild>
				<button type="button" className={styles.trigger}>
					<Share1Icon width={14} height={14} aria-hidden />
					<span>Share</span>
				</button>
			</Dialog.Trigger>
			<Dialog.Portal>
				<Dialog.Overlay className={styles.overlay} />
				<Dialog.Content className={styles.content} aria-describedby={undefined}>
					<Dialog.Title className={styles.title}>Share Your POV</Dialog.Title>
					<p className={styles.description}>
						Part of the goal of POV Builders is to take these POVs and share them &mdash; a way to convey the complex nuance of
						these topics easily and consistently. Post it standalone or include it in a longer post inviting others to join the
						conversation!
					</p>

					{hasTopicContext && (
						<div className={styles.viewPicker}>
							{SHARE_VIEWS.map(v => (
								<button
									key={v.key}
									type="button"
									className={`${styles.viewOption}${selectedView === v.key ? ` ${styles.viewOptionSelected}` : ''}`}
									onClick={(): void => setSelectedView(v.key)}
								>
									{v.label}
								</button>
							))}
						</div>
					)}

					<div className={styles.urlRow}>
						<span className={styles.urlText}>{shareUrl}</span>
						<button type="button" className={styles.copyBtn} onClick={copyLink}>
							<CopyIcon width={13} height={13} aria-hidden />
							{copied ? 'Copied!' : 'Copy'}
						</button>
					</div>

					<div className={styles.footer}>
						<Dialog.Close asChild>
							<button type="button" className={styles.doneBtn}>
								Done
							</button>
						</Dialog.Close>
					</div>
				</Dialog.Content>
			</Dialog.Portal>
		</Dialog.Root>
	);
}
