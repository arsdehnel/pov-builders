'use client';
import { ArrowRightIcon, CheckIcon, ChevronDownIcon } from '@radix-ui/react-icons';
import { Popover } from 'radix-ui';
import { useCallback, useState } from 'react';
import { navigate } from 'rwsdk/client';
import { topicUrl, VIEW_MODES } from '@/data/navigation';
import type { TopicDBRead } from '@/types';

function ContextItem({
	label,
	value,
	children,
}: {
	label: string;
	value: string;
	children: (close: () => void) => React.ReactNode;
}): React.ReactNode {
	const [open, setOpen] = useState(false);
	const close = useCallback(() => setOpen(false), []);
	return (
		<div className="nav-context-item">
			<div className="nav-context-text">
				<span className="nav-context-label">{label}</span>
				<span className="nav-context-value">{value}</span>
			</div>
			<Popover.Root open={open} onOpenChange={setOpen}>
				<Popover.Trigger asChild>
					<button type="button" className="nav-context-change">
						<span className="nav-context-change-label">change</span>
						<ChevronDownIcon className="nav-context-change-icon" aria-hidden />
					</button>
				</Popover.Trigger>
				<Popover.Portal>
					<Popover.Content className="nav-context-panel" align="start" sideOffset={8}>
						{children(close)}
					</Popover.Content>
				</Popover.Portal>
			</Popover.Root>
		</div>
	);
}

export default function NavContextBar({
	topics,
	currentTopicSubdomain,
	currentTopicTitle,
	siteSection,
	currentBuilderKey,
	currentHostname,
}: {
	topics: TopicDBRead[];
	currentTopicSubdomain: string | null;
	currentTopicTitle: string | null;
	siteSection: string;
	currentBuilderKey: string | null;
	currentHostname: string;
}): React.ReactNode {
	const currentBuilder = VIEW_MODES.find(m => m.key === currentBuilderKey);
	const isTopicPage = siteSection === 'builders' || siteSection === 'home';

	return (
		<div className="nav-context-bar">
			{isTopicPage && currentTopicTitle && (
				<ContextItem label="Current topic:" value={currentTopicTitle}>
					{(close: () => void): React.ReactNode =>
						topics.map(topic => (
							<div
								key={topic.subdomain}
								className={`nav-context-panel-row${topic.subdomain === currentTopicSubdomain ? ' nav-context-panel-row--current' : ''}`}
							>
								<div className="nav-context-panel-row-info">
									<span className="nav-context-panel-row-title">{topic.title}</span>
									{topic.description && <span className="nav-context-panel-row-desc">{topic.description}</span>}
								</div>
								{topic.subdomain === currentTopicSubdomain ? (
									<span className="nav-context-panel-status">
										<CheckIcon width={13} height={13} aria-hidden />
										Current
									</span>
								) : (
									<button
										type="button"
										className="nav-context-panel-action"
										onClick={(): void => {
											close();
											window.location.href = topicUrl(topic.subdomain, currentHostname);
										}}
									>
										Explore
										<ArrowRightIcon width={13} height={13} aria-hidden />
									</button>
								)}
							</div>
						))
					}
				</ContextItem>
			)}

			{isTopicPage && currentTopicSubdomain && (
				<ContextItem label="Current builder:" value={currentBuilder?.label ?? 'Survey'}>
					{(close: () => void): React.ReactNode =>
						VIEW_MODES.map(mode => (
							<div
								key={mode.key}
								className={`nav-context-panel-row${mode.key === currentBuilderKey ? ' nav-context-panel-row--current' : ''}`}
							>
								<div className="nav-context-panel-row-info">
									<span className="nav-context-panel-row-title">{mode.label}</span>
									<span className="nav-context-panel-row-desc">{mode.description}</span>
								</div>
								{mode.key === currentBuilderKey ? (
									<span className="nav-context-panel-status">
										<CheckIcon width={13} height={13} aria-hidden />
										Current
									</span>
								) : (
									<button
										type="button"
										className="nav-context-panel-action"
										onClick={(): void => {
											close();
											void navigate(`/builders/${mode.key}`);
										}}
									>
										Use
										<ArrowRightIcon width={13} height={13} aria-hidden />
									</button>
								)}
							</div>
						))
					}
				</ContextItem>
			)}
		</div>
	);
}
