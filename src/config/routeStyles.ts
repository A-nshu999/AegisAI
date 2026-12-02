export type RouteRole =
  | 'citizen_primary'
  | 'citizen_alternate'
  | 'rescue_primary'
  | 'rescue_alternate';

export interface RouteStyleSpec {
  id: RouteRole;
  label: string;
  color: string;
  weight: number;
  dashArray?: string;
  casingColor?: string;
  casingWeight?: number;
  legendSample: string;
}

export const ROUTE_STYLES: Record<RouteRole, RouteStyleSpec> = {
  citizen_primary: {
    id: 'citizen_primary',
    label: 'Citizen evacuation — primary',
    color: '#22C55E',
    weight: 6,
    casingColor: '#F8FBFF',
    casingWeight: 9,
    legendSample: 'Solid 6px green with white casing',
  },
  citizen_alternate: {
    id: 'citizen_alternate',
    label: 'Citizen evacuation — alternate',
    color: '#86EFAC',
    weight: 4,
    dashArray: '8 6',
    legendSample: 'Dashed 4px light green',
  },
  rescue_primary: {
    id: 'rescue_primary',
    label: 'Rescue — primary',
    color: '#3B82F6',
    weight: 6,
    casingColor: '#F8FBFF',
    casingWeight: 9,
    legendSample: 'Solid 6px blue with white casing',
  },
  rescue_alternate: {
    id: 'rescue_alternate',
    label: 'Rescue — alternate',
    color: '#A78BFA',
    weight: 4,
    dashArray: '2 6',
    legendSample: 'Dotted 4px violet',
  },
};

export const ROUTE_STYLE_LIST: RouteStyleSpec[] = Object.values(ROUTE_STYLES);
