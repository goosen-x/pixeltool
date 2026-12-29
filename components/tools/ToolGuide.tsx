import type { ReactNode } from 'react'
import Image from 'next/image'
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow
} from '@/components/gooseui/table'
import { toolDiagrams } from '@/lib/constants/tool-diagrams'
import styles from './ToolGuide.module.css'

export function ToolGuide({ children }: { children: ReactNode }) {
	return <div className={styles.guide}>{children}</div>
}

export function ToolDiagram({
	slug,
	children
}: {
	slug: keyof typeof toolDiagrams
	children: ReactNode
}) {
	const item = toolDiagrams[slug]
	return (
		<figure className={styles.figure}>
			<picture>
				{'mobile' in item && (
					<source
						media='(max-width: 40rem)'
						srcSet={item.mobile.src}
						width={item.mobile.width}
						height={item.mobile.height}
					/>
				)}
				<Image
					unoptimized
					src={item.src}
					alt={item.alt}
					width={item.width}
					height={item.height}
				/>
			</picture>
			<figcaption>{children}</figcaption>
		</figure>
	)
}

type Row = readonly [string, string, ...string[]]

export function ExampleTable({
	headers,
	rows
}: {
	headers: Row
	rows: readonly Row[]
}) {
	return (
		<Table
			scrollLeftLabel='Прокрутить влево'
			scrollRightLabel='Прокрутить вправо'
			className={styles.examples}
		>
			<TableHeader>
				<TableRow>
					{headers.map(label => (
						<TableHead key={label} scope='col'>
							{label}
						</TableHead>
					))}
				</TableRow>
			</TableHeader>
			<TableBody>
				{rows.map(([name, ...values]) => (
					<TableRow key={name}>
						<TableHead scope='row'>{name}</TableHead>
						{values.map((value, i) => (
							<TableCell key={headers[i + 1]}>{value}</TableCell>
						))}
					</TableRow>
				))}
			</TableBody>
		</Table>
	)
}
