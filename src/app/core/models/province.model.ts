import {CityModel} from './city.model';

export interface ProvinceModel {
  id: number;
  provinceName: string;
  cities?: CityModel[]
}
