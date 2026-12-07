import type {
  ReactNode,
} from 'react'

import {
  U,
} from '@/signs/gb/kit'

interface IconProps {
  x: number
  y: number
  size: number
  fill: string
}

// 图标原稿采用 100×100 方格，调用处统一传入 h。
function Icon({
  x, y, size, fill, children,
}: IconProps & { children: ReactNode }) {
  return <g transform={`translate(${x * U} ${y * U}) scale(${size * U / 100})`} fill={fill}>
    {children}
  </g>
}

export function PhoneIcon(props: IconProps) {
  return <Icon {...props}>
    <path d="M17 6 31 3 39 32 26 36Q35 61 57 76L66 66 88 87 78 96Q73 100 65 96 15 72 8 20 7 11 17 6Z" />
    <path d="m34 2 6-1q3 0 4 4l6 22q1 3-2 4l-5 1Zm35 61 4-4q2-2 5 0l17 17q3 3 0 6l-4 3Z" />
  </Icon>
}

export function RadioIcon({
  x, y, size, fill,
}: IconProps) {
  return <Icon x={x} y={y} size={size} fill={fill}>
    <rect x="1" y="19" width="7" height="14" />
    {[24, 47, 70, 93].map((start, index) => {
      const halfHeight = 10 + index * 5
      return <path
        key={start}
        d={`M${start} ${26 - halfHeight} Q${start + 3 + index} 26 ${start} ${26 + halfHeight}`}
        fill="none" stroke={fill} strokeWidth={3.4 - index * 0.5}
      />
    })}
  </Icon>
}

export function ParkingIcon(props: IconProps) {
  return <Icon {...props}>
    <path fillRule="evenodd" d="M10 0h48a24 24 0 0 1 0 48H42v39h11v13H10V87h11V13H10Zm32 12v24h12a12 12 0 0 0 0-24Z" />
  </Icon>
}

export function FuelIcon(props: IconProps) {
  return <Icon {...props}>
    <path fillRule="evenodd" d="M26 0h38v93h20v7H5v-7h21Zm5 5v23h28V5Z" />
    <path d="M64 6 78 17 78 51Q78 65 84 77 89 92 76 94 66 94 66 82V41h6v41q0 6 4 6 6-1 3-9-7-13-7-28V23l-8-6Z" />
  </Icon>
}

export function DiningIcon(props: IconProps) {
  return <Icon {...props}>
    <path d="M12 2q-6-6-7 3-2 16 27 42l5-3 44 54q5 5 10-1 3-4-1-8Z" />
    <path d="m75 0 3 2-14 18 3 2L83 3l3 2-15 19 3 2L90 7l3 2-15 20 3 2L97 12l3 2-17 25-11 1-55 58q-6 5-10-1-3-4 1-9l53-60 1-12Z" />
  </Icon>
}

export function LodgingIcon(props: IconProps) {
  return <Icon {...props}>
    <circle cx="25" cy="50" r="5" />
    <path d="M0 44h5v5q20 1 22 24h7q2-24 21-24h40v-5h5v56h-5V82H5v18H0Z" />
  </Icon>
}

export function RepairIcon(props: IconProps) {
  return <Icon {...props}>
    <path fillRule="evenodd" d="M44 0 47 15 53 15 51 0Q70 10 62 25L55 37 54 94a6 6 0 0 1-12 0l1-57-8-15Q32 8 44 0Zm3 89a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z" />
  </Icon>
}

export function ChargingIcon(props: IconProps) {
  return <Icon {...props}>
    <path fillRule="evenodd" d="M20 1h49v91h12v8H9v-8h11Zm7 7v75h35V8Z" />
    <path d="M48 20 34 47h10l-4 21 16-30H45ZM69 45h8v30a5 5 0 0 0 10 0V39h-4V26h3v-8h4v8h5v-8h4v8h2v13h-7v36a12 12 0 0 1-24 0Z" />
  </Icon>
}

export function RestroomIcon(props: IconProps) {
  return <Icon {...props}>
    <circle cx="25" cy="13" r="10" />
    <circle cx="75" cy="13" r="10" />
    <path d="M14 26h22l7 35h-8l-4-22v58H20V65h-3v32H9V39l-3 22H0Zm53 0h16l15 36h-8l-10-24 10 38H79v21h-8V76h-9l9-38-11 24h-8ZM47 5h6v92h-6Z" />
  </Icon>
}

export function CafeIcon(props: IconProps) {
  return <Icon {...props}>
    <path fillRule="evenodd" d="M10 19h79q13 0 10 11-1 6-11 11l-15 8q-5 7-15 13H34Q10 47 10 19Zm74 6-5 15 12-8q5-5 0-7Z" />
    <path d="M4 65h87q4 0 3 4-2 7-10 7H13q-8 0-11-7-1-4 2-4Z" />
  </Icon>
}

export function EtcIcon(props: IconProps) {
  return <Icon {...props}>
    <path d="M2 30h28v7H10v9h15v7H10v10h20v7H2Zm32 0h30v7H53v33h-8V37H34Zm64 9-7 4q-3-6-9-6-9 0-9 13t9 13q6 0 9-6l7 4q-5 10-16 10-17 0-17-21t17-21q11 0 16 10Z" />
  </Icon>
}

export function TollBoothIcon(props: IconProps) {
  return <Icon {...props}>
    <path d="M0 0h76v25h-6V6H6v88h70v6H0Zm16 56q0-6 7-6h18q7 0 12 8l6 8h11q5 0 5 5t-5 5H55l-9-9h-2v23H16Zm65 5h19v11H81Z" />
    <circle cx="34" cy="36" r="10.5" />
  </Icon>
}

export function ClimbingIcon(props: IconProps) {
  return <Icon {...props}>
    <path d="M0 20h13v37L0 65Zm0 53 33-20V28L20 42V21L40 0l20 21v21L46 28v33L13 81v19H0Z" />
  </Icon>
}
