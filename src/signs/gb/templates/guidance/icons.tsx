import {
  U,
} from '@/signs/gb/kit'

interface IconProps {
  x: number
  y: number
  size: number
  fill: string
}

/** 图标原点为左上角，内部用归一化坐标，调用尺寸为 h。 */
export function PhoneIcon({
  x, y, size, fill,
}: IconProps) {
  return <path
    transform={`translate(${x * U} ${y * U}) scale(${size * U})`}
    d="M.15 .1Q.23 .02 .34 0L.43 .28Q.44 .32 .39 .34L.3 .37Q.33 .54 .56 .77L.65 .7Q.68 .67 .72 .7L.91 .88Q.95 .93 .88 .96L.77 1Q.58 .98 .38 .75Q.13 .46 .13 .21Z"
    fill={fill}
  />
}

export function CardIcon({
  x, y, size, fill,
}: IconProps) {
  return <path
    transform={`translate(${x * U} ${y * U}) scale(${size * U})`}
    d="M0 0H.8V.22H0ZM.52 .47 1 .62V.98L.52 .83Z" fill={fill}
  />
}

export function CardHandIcon({
  x, y, size, fill,
}: IconProps) {
  return <path
    transform={`translate(${x * U} ${y * U}) scale(${size * U})`}
    d="M1 .36Q.73 .35 .58 .24L.37 .06Q.27 0 .32 .1L.41 .21Q.32 .27 .1 .14Q.04 .12 .08 .17L.28 .32 .05 .21Q-.01 .18 .02 .24Q.19 .43 .34 .43Q.51 .42 .63 .5Q.79 .56 1 .58Z"
    fill={fill}
  />
}

/** 图296a：ETC 字样是图形的一部分。 */
export function EtcIcon({
  x, y, size, fill,
}: IconProps) {
  return <path
    transform={`translate(${x * U} ${y * U}) scale(${size * U})`}
    d="M0 0H.29V.074H.078V.16H.24V.234H.078V.31H.29V.384H0ZM.335 0H.625V.074H.52V.384H.44V.074H.335ZM1 .079 .93 .119Q.897 .065 .849 .065Q.755 .065 .755 .192T.849 .318Q.897 .318 .93 .264L1 .303Q.951 .39 .847 .39Q.676 .39 .676 .192T.847 -.006Q.951 -.006 1 .079Z"
    fill={fill}
  />
}

export function ManualTollIcon({
  x, y, size, fill,
}: IconProps) {
  return <g transform={`translate(${x * U} ${y * U}) scale(${size * U})`} fill={fill}>
    <path d="M.04 0H.75V.23H.69V.06H.1V.878H.75V.938H.04Z" />
    <circle cx={0.36} cy={0.34} r={0.097} />
    <path d="M.19 .83V.53Q.19 .47 .29 .47H.41Q.46 .47 .5 .52L.59 .63H.7Q.758 .63 .75 .678Q.75 .71 .71 .71H.56L.47 .63V.83ZM.8 .58H.98V.68H.8Z" />
  </g>
}
