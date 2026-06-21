import { VariableItem, SafetyCheckItem, DataTableRow } from './types';

export const INITIAL_VARIABLES: VariableItem[] = [
  {
    id: 'var-1',
    name: 'Diện tích đáy con thuyền nhôm (cm²)',
    type: 'independent',
    unit: 'cm²',
    checked: true,
  },
  {
    id: 'var-2',
    name: 'Số lượng đồng xu mang được trước khi chìm (chiếc)',
    type: 'dependent',
    unit: 'chiếc',
    checked: true,
  },
  {
    id: 'var-3',
    name: 'Khối lượng của từng đồng xu',
    type: 'control',
    controlMethod: 'Sử dụng các đồng xu 1000đ cùng kích thước và chất liệu đồng nhất.',
    checked: false,
  },
  {
    id: 'var-4',
    name: 'Thể tích nước trong chậu',
    type: 'control',
    controlMethod: 'Đong đúng 5 lít nước vào chậu nhựa tròn, giữ mực nước không đổi.',
    checked: false,
  },
  {
    id: 'var-5',
    name: 'Loại giấy nhôm chế tạo thuyền',
    type: 'control',
    controlMethod: 'Cắt cùng một cuộn giấy nhôm mỏng thực phẩm có độ dày tiêu chuẩn.',
    checked: false,
  }
];

export const INITIAL_SAFETY_CHECKS: SafetyCheckItem[] = [
  {
    id: 'safe-1',
    riskDescription: 'Mép giấy nhôm mỏng sau khi cắt bằng kéo rất sắc bén, dễ gây xước hoặc đứt tay học sinh.',
    mitigationPlan: 'Dùng găng tay bảo hộ cao su mỏng hoặc bọc viền mép gấp cẩn thận. Cầm nhẹ nhàng.',
    acknowledged: false,
  },
  {
    id: 'safe-2',
    riskDescription: 'Nước chậu thí nghiệm có thể tràn đổ ra bàn gỗ tủ điện gây trơn trượt hoặc rò điện.',
    mitigationPlan: 'Đặt khay nhựa chống tràn phía dưới chậu nước. Lau sạch ngay nước rớt bằng khăn lau cotton.',
    acknowledged: false,
  },
  {
    id: 'safe-3',
    riskDescription: 'Đồng xu rơi bắn mạnh làm vòm nước bắn vào mắt học sinh kế bên.',
    mitigationPlan: 'Đặt nhẹ từng đồng xu vào tâm thuyền nhôm từ khoảng cách thấp (dưới 1cm sát mực nước).',
    acknowledged: false,
  }
];

export const INITIAL_DATA_ROWS: DataTableRow[] = [
  { id: 'row-1', baseArea: 4, trial1: '', trial2: '', average: null, status: null },
  { id: 'row-2', baseArea: 8, trial1: '', trial2: '', average: null, status: null },
  { id: 'row-3', baseArea: 12, trial1: '', trial2: '', average: null, status: null },
  { id: 'row-4', baseArea: 16, trial1: '', trial2: '', average: null, status: null },
  { id: 'row-5', baseArea: 20, trial1: '', trial2: '', average: null, status: null }
];

export const SAMPLE_SGK_DATA: DataTableRow[] = [
  { id: 'row-1', baseArea: 4, trial1: 3, trial2: 3, average: 3.0, status: 'sunk' },
  { id: 'row-2', baseArea: 8, trial1: 6, trial2: 5, average: 5.5, status: 'sunk' },
  { id: 'row-3', baseArea: 12, trial1: 8, trial2: 9, average: 8.5, status: 'sunk' },
  { id: 'row-4', baseArea: 16, trial1: 12, trial2: 11, average: 11.5, status: 'sunk' },
  { id: 'row-5', baseArea: 20, trial1: 15, trial2: 14, average: 14.5, status: 'sunk' }
];

export const VOCABULARY_BANK = [
  'lực đẩy nổi (upthrust)',
  'chiếm chỗ (displaced)',
  'khối lượng (mass)',
  'trọng lượng (weight)',
  'thể tích (volume)',
  'diện tích đáy (base area)',
  'giấy nhôm (aluminium foil)',
  'đồng xu (coins)',
  'lực cản (drag)',
  'chìm xuống (sunk)'
];
