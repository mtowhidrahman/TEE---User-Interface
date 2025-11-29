import { Injectable } from '@angular/core';

import { HttpClient, HttpParams } from '@angular/common/http';
import { ResponsePayload } from 'src/app/interfaces/core/response-payload.interface';
import { environment } from 'src/environments/environment';
import {FilterData} from "../../interfaces/core/filter-data.interface";
import {Order} from "../../interfaces/common/product-order.interface";
const API_ORDER = environment.apiBaseLink + '/api/product-order/';
@Injectable({
  providedIn: 'root'
})
export class ProductOrderService {

  constructor(
    private httpClient: HttpClient
  ) {
  }

  /**
   * addOrder
   * getOrdersByUser
   * getOrderById
   * updateOrderById
   * updateOrderSessionKey
   */

  addOrder(data: Order) {
    return this.httpClient.post<ResponsePayload>(API_ORDER + 'add', data);
  }

  // getOrdersByUser(filterData: FilterData, searchQuery?: string) {
  //   let params = new HttpParams();
  //   if (searchQuery) {
  //     params = params.append('q', searchQuery);
  //   }
  //   return this.httpClient.post<{ data: Order[], count: number, success: boolean }>(API_ORDER + 'get-orders-by-user', filterData, { params });
  // }

  // product-order.service.ts
// product-order.service.ts
  getOrdersByUser(filterData: FilterData, searchQuery?: string) {
    let params = new HttpParams();

    if (searchQuery) params = params.set('q', searchQuery);

    if (filterData?.pagination) {
      const { pageSize, currentPage } = filterData.pagination as any;
      if (pageSize !== undefined)   params = params.set('pageSize', String(pageSize));
      if (currentPage !== undefined) params = params.set('currentPage', String(currentPage));
    }

    if (filterData?.filter && Object.keys(filterData.filter).length) {
      params = params.set('filter', JSON.stringify(filterData.filter));
    }

    if (filterData?.select && Object.keys(filterData.select).length) {
      params = params.set('select', JSON.stringify(filterData.select));
    }

    if (filterData?.sort && Object.keys(filterData.sort).length) {
      params = params.set('sort', JSON.stringify(filterData.sort));
    }

    return this.httpClient.get<{ data: Order[]; count: number; success: boolean }>(
      API_ORDER + 'get-orders-by-user',
      { params }
    );
  }




  getOrderById(id: string, select?: string) {
    let params = new HttpParams();
    if (select) {
      params = params.append('select', select);
    }
    return this.httpClient.get<{ data: Order, message: string, success: boolean }>(API_ORDER + id, { params });
  }

  updateOrderById(id: string, data: Order) {
    return this.httpClient.put<{ message: string, success: boolean }>(API_ORDER + 'update/' + id, data);
  }


  updateOrderSessionKey(id: string, data: any) {
    return this.httpClient.put<{ message: string, success: boolean }>(API_ORDER + 'update-order-session-key/' + id, data);
  }

}
