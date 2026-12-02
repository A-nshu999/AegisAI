import { INDIA_DISTRICTS_BY_REGION } from '@/config/indiaDistricts';

export type RegionType = 'NATIONAL' | 'STATE' | 'UT';

export interface DistrictConfig {
  id: string;
  name: string;
  lat: number;
  lon: number;
}

export interface RegionConfig {
  id: string;
  name: string;
  code: string;
  type: RegionType;
  centroid: [number, number]; // [lat, lon]
  bounds: [[number, number], [number, number]]; // [[south, west], [north, east]]
  geojsonRef: string;
  districts: DistrictConfig[];
}

export const ALL_INDIA_REGION: RegionConfig = {
  id: 'all-india',
  name: 'All India',
  code: 'IND',
  type: 'NATIONAL',
  centroid: [22.3511, 78.6677],
  bounds: [
    [6.5, 68.0],
    [35.6, 97.4],
  ],
  geojsonRef: 'india_national_2024',
  districts: [],
};

const RAW_INDIAN_REGIONS: RegionConfig[] = [
  // 28 STATES
  {
    id: 'andhra-pradesh',
    name: 'Andhra Pradesh',
    code: 'AP',
    type: 'STATE',
    centroid: [15.9129, 79.74],
    bounds: [
      [12.6, 76.7],
      [19.1, 84.8],
    ],
    geojsonRef: 'IN-AP',
    districts: [
      { id: 'visakhapatnam', name: 'Visakhapatnam', lat: 17.6868, lon: 83.2185 },
      { id: 'vijayawada', name: 'NTR (Vijayawada)', lat: 16.5062, lon: 80.648 },
      { id: 'kakinada', name: 'Kakinada', lat: 16.9891, lon: 82.2475 },
      { id: 'tirupati', name: 'Tirupati', lat: 13.6288, lon: 79.4192 },
    ],
  },
  {
    id: 'arunachal-pradesh',
    name: 'Arunachal Pradesh',
    code: 'AR',
    type: 'STATE',
    centroid: [28.218, 94.7278],
    bounds: [
      [26.6, 91.5],
      [29.5, 97.4],
    ],
    geojsonRef: 'IN-AR',
    districts: [
      { id: 'itanagar', name: 'Papum Pare (Itanagar)', lat: 27.0844, lon: 93.6053 },
      { id: 'tawang', name: 'Tawang', lat: 27.586, lon: 91.8594 },
      { id: 'pasighat', name: 'East Siang (Pasighat)', lat: 28.066, lon: 95.326 },
    ],
  },
  {
    id: 'assam',
    name: 'Assam',
    code: 'AS',
    type: 'STATE',
    centroid: [26.2006, 92.9376],
    bounds: [
      [24.1, 89.7],
      [27.9, 96.0],
    ],
    geojsonRef: 'IN-AS',
    districts: [
      { id: 'guwahati', name: 'Kamrup Metro (Guwahati)', lat: 26.1445, lon: 91.7362 },
      { id: 'jorhat', name: 'Jorhat', lat: 26.7509, lon: 94.2037 },
      { id: 'silchar', name: 'Cachar (Silchar)', lat: 24.8333, lon: 92.7789 },
      { id: 'dibrugarh', name: 'Dibrugarh', lat: 27.4728, lon: 94.912 },
    ],
  },
  {
    id: 'bihar',
    name: 'Bihar',
    code: 'BR',
    type: 'STATE',
    centroid: [25.0961, 85.3131],
    bounds: [
      [24.3, 83.3],
      [27.5, 88.3],
    ],
    geojsonRef: 'IN-BR',
    districts: [
      { id: 'patna', name: 'Patna', lat: 25.5941, lon: 85.1376 },
      { id: 'darbhanga', name: 'Darbhanga', lat: 26.1542, lon: 85.8918 },
      { id: 'supaul', name: 'Supaul', lat: 26.1225, lon: 86.602 },
      { id: 'purnia', name: 'Purnia', lat: 25.7771, lon: 87.4753 },
    ],
  },
  {
    id: 'chhattisgarh',
    name: 'Chhattisgarh',
    code: 'CG',
    type: 'STATE',
    centroid: [21.2787, 81.8661],
    bounds: [
      [17.8, 80.2],
      [24.1, 84.4],
    ],
    geojsonRef: 'IN-CT',
    districts: [
      { id: 'raipur', name: 'Raipur', lat: 21.2514, lon: 81.6296 },
      { id: 'bastar', name: 'Bastar (Jagdalpur)', lat: 19.0785, lon: 82.0217 },
      { id: 'bilaspur', name: 'Bilaspur', lat: 22.0797, lon: 82.1409 },
    ],
  },
  {
    id: 'goa',
    name: 'Goa',
    code: 'GA',
    type: 'STATE',
    centroid: [15.2993, 74.124],
    bounds: [
      [14.85, 73.65],
      [15.8, 74.35],
    ],
    geojsonRef: 'IN-GA',
    districts: [
      { id: 'north-goa', name: 'North Goa (Panaji)', lat: 15.4909, lon: 73.8278 },
      { id: 'south-goa', name: 'South Goa (Margao)', lat: 15.2832, lon: 73.9862 },
    ],
  },
  {
    id: 'gujarat',
    name: 'Gujarat',
    code: 'GJ',
    type: 'STATE',
    centroid: [22.2587, 71.1924],
    bounds: [
      [20.1, 68.1],
      [24.7, 74.5],
    ],
    geojsonRef: 'IN-GJ',
    districts: [
      { id: 'ahmedabad', name: 'Ahmedabad', lat: 23.0225, lon: 72.5714 },
      { id: 'kachchh', name: 'Kachchh (Bhuj)', lat: 23.242, lon: 69.6669 },
      { id: 'surat', name: 'Surat', lat: 21.1702, lon: 72.8311 },
      { id: 'porbandar', name: 'Porbandar', lat: 21.6417, lon: 69.6293 },
    ],
  },
  {
    id: 'haryana',
    name: 'Haryana',
    code: 'HR',
    type: 'STATE',
    centroid: [29.0588, 76.0856],
    bounds: [
      [27.6, 74.4],
      [30.9, 77.6],
    ],
    geojsonRef: 'IN-HR',
    districts: [
      { id: 'gurugram', name: 'Gurugram', lat: 28.4595, lon: 77.0266 },
      { id: 'ambala', name: 'Ambala', lat: 30.3782, lon: 76.7767 },
      { id: 'hisar', name: 'Hisar', lat: 29.1492, lon: 75.7217 },
    ],
  },
  {
    id: 'himachal-pradesh',
    name: 'Himachal Pradesh',
    code: 'HP',
    type: 'STATE',
    centroid: [31.1048, 77.1734],
    bounds: [
      [30.3, 75.5],
      [33.2, 79.0],
    ],
    geojsonRef: 'IN-HP',
    districts: [
      { id: 'shimla', name: 'Shimla', lat: 31.1048, lon: 77.1734 },
      { id: 'kullu', name: 'Kullu', lat: 31.9579, lon: 77.1095 },
      { id: 'mandi', name: 'Mandi', lat: 31.7087, lon: 76.932 },
      { id: 'kinnaur', name: 'Kinnaur', lat: 31.5829, lon: 78.4754 },
    ],
  },
  {
    id: 'jharkhand',
    name: 'Jharkhand',
    code: 'JH',
    type: 'STATE',
    centroid: [23.6102, 85.2799],
    bounds: [
      [21.9, 83.3],
      [25.3, 87.9],
    ],
    geojsonRef: 'IN-JH',
    districts: [
      { id: 'ranchi', name: 'Ranchi', lat: 23.3441, lon: 85.3096 },
      { id: 'dhanbad', name: 'Dhanbad', lat: 23.7957, lon: 86.4304 },
      { id: 'jamshedpur', name: 'East Singhbhum', lat: 22.8046, lon: 86.2029 },
    ],
  },
  {
    id: 'karnataka',
    name: 'Karnataka',
    code: 'KA',
    type: 'STATE',
    centroid: [15.3173, 75.7139],
    bounds: [
      [11.6, 74.0],
      [18.4, 78.6],
    ],
    geojsonRef: 'IN-KA',
    districts: [
      { id: 'bengaluru', name: 'Bengaluru Urban', lat: 12.9716, lon: 77.5946 },
      { id: 'kodagu', name: 'Kodagu', lat: 12.3375, lon: 75.8069 },
      { id: 'mangaluru', name: 'Dakshina Kannada', lat: 12.9141, lon: 74.856 },
      { id: 'belagavi', name: 'Belagavi', lat: 15.8497, lon: 74.4977 },
    ],
  },
  {
    id: 'kerala',
    name: 'Kerala',
    code: 'KL',
    type: 'STATE',
    centroid: [10.8505, 76.2711],
    bounds: [
      [8.2, 74.8],
      [12.8, 77.4],
    ],
    geojsonRef: 'IN-KL',
    districts: [
      { id: 'wayanad', name: 'Wayanad', lat: 11.6854, lon: 76.132 },
      { id: 'idukki', name: 'Idukki', lat: 9.9189, lon: 77.1025 },
      { id: 'ernakulam', name: 'Ernakulam', lat: 9.9816, lon: 76.2999 },
      { id: 'thiruvananthapuram', name: 'Thiruvananthapuram', lat: 8.5241, lon: 76.9366 },
    ],
  },
  {
    id: 'madhya-pradesh',
    name: 'Madhya Pradesh',
    code: 'MP',
    type: 'STATE',
    centroid: [22.9734, 78.6569],
    bounds: [
      [21.1, 74.0],
      [26.9, 82.8],
    ],
    geojsonRef: 'IN-MP',
    districts: [
      { id: 'bhopal', name: 'Bhopal', lat: 23.2599, lon: 77.4126 },
      { id: 'indore', name: 'Indore', lat: 22.7196, lon: 75.8577 },
      { id: 'jabalpur', name: 'Jabalpur', lat: 23.1815, lon: 79.9864 },
    ],
  },
  {
    id: 'maharashtra',
    name: 'Maharashtra',
    code: 'MH',
    type: 'STATE',
    centroid: [19.7515, 75.7139],
    bounds: [
      [15.6, 72.6],
      [22.0, 80.9],
    ],
    geojsonRef: 'IN-MH',
    districts: [
      { id: 'mumbai', name: 'Mumbai Suburban', lat: 19.076, lon: 72.8777 },
      { id: 'pune', name: 'Pune', lat: 18.5204, lon: 73.8567 },
      { id: 'raigad', name: 'Raigad', lat: 18.5158, lon: 73.1822 },
      { id: 'nagpur', name: 'Nagpur', lat: 21.1458, lon: 79.0882 },
    ],
  },
  {
    id: 'manipur',
    name: 'Manipur',
    code: 'MN',
    type: 'STATE',
    centroid: [24.6637, 93.9063],
    bounds: [
      [23.8, 93.0],
      [25.7, 94.8],
    ],
    geojsonRef: 'IN-MN',
    districts: [
      { id: 'imphal', name: 'Imphal West', lat: 24.817, lon: 93.9368 },
      { id: 'noney', name: 'Noney', lat: 24.862, lon: 93.621 },
    ],
  },
  {
    id: 'meghalaya',
    name: 'Meghalaya',
    code: 'ML',
    type: 'STATE',
    centroid: [25.467, 91.3662],
    bounds: [
      [25.0, 89.8],
      [26.1, 92.8],
    ],
    geojsonRef: 'IN-ML',
    districts: [
      { id: 'shillong', name: 'East Khasi Hills (Shillong)', lat: 25.5788, lon: 91.8933 },
      { id: 'tura', name: 'West Garo Hills (Tura)', lat: 25.5141, lon: 90.2032 },
    ],
  },
  {
    id: 'mizoram',
    name: 'Mizoram',
    code: 'MZ',
    type: 'STATE',
    centroid: [23.1645, 92.9376],
    bounds: [
      [21.9, 92.2],
      [24.5, 93.4],
    ],
    geojsonRef: 'IN-MZ',
    districts: [
      { id: 'aizawl', name: 'Aizawl', lat: 23.7271, lon: 92.7176 },
      { id: 'lunglei', name: 'Lunglei', lat: 22.8856, lon: 92.7478 },
    ],
  },
  {
    id: 'nagaland',
    name: 'Nagaland',
    code: 'NL',
    type: 'STATE',
    centroid: [26.1584, 94.5624],
    bounds: [
      [25.2, 93.3],
      [27.0, 95.3],
    ],
    geojsonRef: 'IN-NL',
    districts: [
      { id: 'kohima', name: 'Kohima', lat: 25.6751, lon: 94.1086 },
      { id: 'dimapur', name: 'Dimapur', lat: 25.9091, lon: 93.7266 },
    ],
  },
  {
    id: 'odisha',
    name: 'Odisha',
    code: 'OD',
    type: 'STATE',
    centroid: [20.9517, 85.0985],
    bounds: [
      [17.8, 81.4],
      [22.6, 87.5],
    ],
    geojsonRef: 'IN-OR',
    districts: [
      { id: 'puri', name: 'Puri', lat: 19.8135, lon: 85.8312 },
      { id: 'bhubaneswar', name: 'Khordha (Bhubaneswar)', lat: 20.2961, lon: 85.8245 },
      { id: 'balasore', name: 'Balasore', lat: 21.4934, lon: 86.9135 },
      { id: 'kendrapara', name: 'Kendrapara', lat: 20.4986, lon: 86.422 },
    ],
  },
  {
    id: 'punjab',
    name: 'Punjab',
    code: 'PB',
    type: 'STATE',
    centroid: [31.1471, 75.3412],
    bounds: [
      [29.5, 73.9],
      [32.5, 76.9],
    ],
    geojsonRef: 'IN-PB',
    districts: [
      { id: 'ludhiana', name: 'Ludhiana', lat: 30.901, lon: 75.8573 },
      { id: 'amritsar', name: 'Amritsar', lat: 31.634, lon: 74.8723 },
      { id: 'patiala', name: 'Patiala', lat: 30.3398, lon: 76.3869 },
    ],
  },
  {
    id: 'rajasthan',
    name: 'Rajasthan',
    code: 'RJ',
    type: 'STATE',
    centroid: [27.0238, 74.2179],
    bounds: [
      [23.0, 69.5],
      [30.2, 78.3],
    ],
    geojsonRef: 'IN-RJ',
    districts: [
      { id: 'jaipur', name: 'Jaipur', lat: 26.9124, lon: 75.7873 },
      { id: 'jaisalmer', name: 'Jaisalmer', lat: 26.9157, lon: 70.9083 },
      { id: 'barmer', name: 'Barmer', lat: 25.7521, lon: 71.3967 },
      { id: 'bikaner', name: 'Bikaner', lat: 28.0229, lon: 73.3119 },
    ],
  },
  {
    id: 'sikkim',
    name: 'Sikkim',
    code: 'SK',
    type: 'STATE',
    centroid: [27.533, 88.5122],
    bounds: [
      [27.0, 88.0],
      [28.1, 88.9],
    ],
    geojsonRef: 'IN-SK',
    districts: [
      { id: 'gangtok', name: 'Gangtok', lat: 27.3314, lon: 88.6138 },
      { id: 'mangan', name: 'Mangan (North Sikkim)', lat: 27.5082, lon: 88.5269 },
    ],
  },
  {
    id: 'tamil-nadu',
    name: 'Tamil Nadu',
    code: 'TN',
    type: 'STATE',
    centroid: [11.1271, 78.6569],
    bounds: [
      [8.0, 76.2],
      [13.6, 80.35],
    ],
    geojsonRef: 'IN-TN',
    districts: [
      { id: 'chennai', name: 'Chennai', lat: 13.0827, lon: 80.2707 },
      { id: 'nagapattinam', name: 'Nagapattinam', lat: 10.7672, lon: 79.8449 },
      { id: 'cuddalore', name: 'Cuddalore', lat: 11.748, lon: 79.7714 },
      { id: 'nilgiris', name: 'The Nilgiris', lat: 11.4102, lon: 76.695 },
    ],
  },
  {
    id: 'telangana',
    name: 'Telangana',
    code: 'TS',
    type: 'STATE',
    centroid: [18.1124, 79.0193],
    bounds: [
      [15.8, 77.2],
      [19.9, 81.3],
    ],
    geojsonRef: 'IN-TG',
    districts: [
      { id: 'hyderabad', name: 'Hyderabad', lat: 17.385, lon: 78.4867 },
      { id: 'warangal', name: 'Warangal', lat: 17.9689, lon: 79.5941 },
      { id: 'khammam', name: 'Khammam', lat: 17.2473, lon: 80.1514 },
    ],
  },
  {
    id: 'tripura',
    name: 'Tripura',
    code: 'TR',
    type: 'STATE',
    centroid: [23.9408, 91.9882],
    bounds: [
      [22.9, 91.1],
      [24.5, 92.3],
    ],
    geojsonRef: 'IN-TR',
    districts: [
      { id: 'agartala', name: 'West Tripura (Agartala)', lat: 23.8315, lon: 91.2868 },
      { id: 'gomati', name: 'Gomati', lat: 23.533, lon: 91.488 },
    ],
  },
  {
    id: 'uttar-pradesh',
    name: 'Uttar Pradesh',
    code: 'UP',
    type: 'STATE',
    centroid: [26.8467, 80.9462],
    bounds: [
      [23.8, 77.1],
      [30.4, 84.6],
    ],
    geojsonRef: 'IN-UP',
    districts: [
      { id: 'lucknow', name: 'Lucknow', lat: 26.8467, lon: 80.9462 },
      { id: 'gorakhpur', name: 'Gorakhpur', lat: 26.7606, lon: 83.3732 },
      { id: 'varanasi', name: 'Varanasi', lat: 25.3176, lon: 82.9739 },
      { id: 'prayagraj', name: 'Prayagraj', lat: 25.4358, lon: 81.8463 },
    ],
  },
  {
    id: 'uttarakhand',
    name: 'Uttarakhand',
    code: 'UK',
    type: 'STATE',
    centroid: [30.0668, 79.0193],
    bounds: [
      [28.7, 77.5],
      [31.5, 81.0],
    ],
    geojsonRef: 'IN-UT',
    districts: [
      { id: 'chamoli', name: 'Chamoli', lat: 30.4052, lon: 79.3316 },
      { id: 'uttarkashi', name: 'Uttarkashi', lat: 30.7268, lon: 78.4354 },
      { id: 'dehradun', name: 'Dehradun', lat: 30.3165, lon: 78.0322 },
      { id: 'pithoragarh', name: 'Pithoragarh', lat: 29.5829, lon: 80.2182 },
    ],
  },
  {
    id: 'west-bengal',
    name: 'West Bengal',
    code: 'WB',
    type: 'STATE',
    centroid: [22.9868, 87.855],
    bounds: [
      [21.5, 85.8],
      [27.2, 89.9],
    ],
    geojsonRef: 'IN-WB',
    districts: [
      { id: 'kolkata', name: 'Kolkata', lat: 22.5726, lon: 88.3639 },
      { id: 'darjeeling', name: 'Darjeeling', lat: 27.041, lon: 88.2663 },
      { id: 'south-24-parganas', name: 'South 24 Parganas', lat: 22.1352, lon: 88.4016 },
    ],
  },

  // 8 UNION TERRITORIES
  {
    id: 'andaman-nicobar',
    name: 'Andaman and Nicobar Islands',
    code: 'AN',
    type: 'UT',
    centroid: [11.7401, 92.6586],
    bounds: [
      [6.7, 92.1],
      [13.7, 94.3],
    ],
    geojsonRef: 'IN-AN',
    districts: [
      { id: 'south-andaman', name: 'South Andaman (Sri Vijaya Puram)', lat: 11.6234, lon: 92.7265 },
      { id: 'nicobar', name: 'Nicobar', lat: 7.1205, lon: 93.7842 },
    ],
  },
  {
    id: 'chandigarh',
    name: 'Chandigarh',
    code: 'CH',
    type: 'UT',
    centroid: [30.7333, 76.7794],
    bounds: [
      [30.65, 76.68],
      [30.82, 76.86],
    ],
    geojsonRef: 'IN-CH',
    districts: [{ id: 'chandigarh-dist', name: 'Chandigarh', lat: 30.7333, lon: 76.7794 }],
  },
  {
    id: 'dnh-dd',
    name: 'Dadra and Nagar Haveli and Daman and Diu',
    code: 'DH',
    type: 'UT',
    centroid: [20.3974, 72.8328],
    bounds: [
      [20.0, 70.85],
      [20.8, 73.25],
    ],
    geojsonRef: 'IN-DN',
    districts: [
      { id: 'daman', name: 'Daman', lat: 20.3974, lon: 72.8328 },
      { id: 'silvassa', name: 'Dadra & Nagar Haveli', lat: 20.2734, lon: 73.0192 },
    ],
  },
  {
    id: 'delhi',
    name: 'Delhi',
    code: 'DL',
    type: 'UT',
    centroid: [28.7041, 77.1025],
    bounds: [
      [28.4, 76.84],
      [28.88, 77.35],
    ],
    geojsonRef: 'IN-DL',
    districts: [
      { id: 'new-delhi', name: 'New Delhi', lat: 28.6139, lon: 77.209 },
      { id: 'east-delhi', name: 'East Delhi (Yamuna Floodplain)', lat: 28.6279, lon: 77.2948 },
    ],
  },
  {
    id: 'jammu-kashmir',
    name: 'Jammu and Kashmir',
    code: 'JK',
    type: 'UT',
    centroid: [33.7782, 76.5762],
    bounds: [
      [32.2, 73.7],
      [34.9, 77.5],
    ],
    geojsonRef: 'IN-JK',
    districts: [
      { id: 'srinagar', name: 'Srinagar', lat: 34.0837, lon: 74.7973 },
      { id: 'ramban', name: 'Ramban', lat: 33.2464, lon: 75.1932 },
      { id: 'jammu', name: 'Jammu', lat: 32.7266, lon: 74.857 },
    ],
  },
  {
    id: 'ladakh',
    name: 'Ladakh',
    code: 'LA',
    type: 'UT',
    centroid: [34.1526, 77.5771],
    bounds: [
      [32.5, 75.8],
      [35.6, 79.9],
    ],
    geojsonRef: 'IN-LA',
    districts: [
      { id: 'leh', name: 'Leh', lat: 34.1526, lon: 77.5771 },
      { id: 'kargil', name: 'Kargil', lat: 34.5539, lon: 76.1349 },
    ],
  },
  {
    id: 'lakshadweep',
    name: 'Lakshadweep',
    code: 'LD',
    type: 'UT',
    centroid: [10.5667, 72.6417],
    bounds: [
      [8.2, 71.8],
      [11.7, 73.8],
    ],
    geojsonRef: 'IN-LD',
    districts: [{ id: 'kavaratti', name: 'Kavaratti', lat: 10.5667, lon: 72.6417 }],
  },
  {
    id: 'puducherry',
    name: 'Puducherry',
    code: 'PY',
    type: 'UT',
    centroid: [11.9416, 79.8083],
    bounds: [
      [10.9, 79.6],
      [12.1, 80.0],
    ],
    geojsonRef: 'IN-PY',
    districts: [
      { id: 'puducherry-dist', name: 'Puducherry', lat: 11.9416, lon: 79.8083 },
      { id: 'karaikal', name: 'Karaikal', lat: 10.9254, lon: 79.838 },
    ],
  },
];

export const INDIAN_REGIONS: RegionConfig[] = RAW_INDIAN_REGIONS.map((region) => ({
  ...region,
  districts: INDIA_DISTRICTS_BY_REGION[region.id] ?? region.districts,
}));

export const ALL_REGIONS_MAP: Record<string, RegionConfig> = {
  [ALL_INDIA_REGION.id]: ALL_INDIA_REGION,
  ...Object.fromEntries(INDIAN_REGIONS.map((r) => [r.id, r])),
};

export function getRegionById(regionId?: string | null): RegionConfig {
  if (!regionId || !ALL_REGIONS_MAP[regionId]) {
    return ALL_INDIA_REGION;
  }
  return ALL_REGIONS_MAP[regionId];
}

export function getStates(): RegionConfig[] {
  return INDIAN_REGIONS.filter((r) => r.type === 'STATE');
}

export function getUnionTerritories(): RegionConfig[] {
  return INDIAN_REGIONS.filter((r) => r.type === 'UT');
}

export function findNearestRegion(lat: number, lon: number): RegionConfig {
  let best = ALL_INDIA_REGION;
  let bestDist = Infinity;
  for (const r of INDIAN_REGIONS) {
    const [[s, w], [n, e]] = r.bounds;
    const inBox = lat >= s && lat <= n && lon >= w && lon <= e;
    const d = Math.hypot(lat - r.centroid[0], lon - r.centroid[1]) * (inBox ? 0.5 : 1);
    if (d < bestDist) {
      bestDist = d;
      best = r;
    }
  }
  return best;
}
