import { Injectable, inject } from '@angular/core';
import { OrderService } from './order.service';
import { MenuService } from './menu.service';
import { Order } from '../models/order.model';
import { TopProductSummary, CategorySalesSummary } from '../models/report.model';

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private orderService = inject(OrderService);
  private menuService = inject(MenuService);

  constructor() {}

  getCompletedOrders(): Order[] {
    return this.orderService.getOrders().filter(o => o.status === 'Completed' || o.paymentStatus === 'Paid');
  }

  getTotalRevenue(): number {
    return this.getCompletedOrders().reduce((acc, o) => acc + o.total, 0);
  }

  getTodayRevenue(): number {
    const today = new Date().toISOString().split('T')[0];
    return this.getCompletedOrders()
      .filter(o => o.createdAt.startsWith(today))
      .reduce((acc, o) => acc + o.total, 0);
  }

  getOrderStats() {
    const orders = this.orderService.getOrders();
    const total = orders.length;
    const completed = orders.filter(o => o.status === 'Completed').length;
    const pending = orders.filter(o => o.status === 'Pending' || o.status === 'Confirmed' || o.status === 'Preparing').length;
    const readyOrServed = orders.filter(o => o.status === 'Ready' || o.status === 'Served').length;
    const cancelled = orders.filter(o => o.status === 'Cancelled').length;

    const dineIn = orders.filter(o => o.orderType === 'Dine-In').length;
    const takeaway = orders.filter(o => o.orderType === 'Takeaway').length;
    const delivery = orders.filter(o => o.orderType === 'Delivery').length;

    return { total, completed, pending, readyOrServed, cancelled, dineIn, takeaway, delivery };
  }

  getTopSellingProducts(limit: number = 5): TopProductSummary[] {
    const orders = this.getCompletedOrders();
    const itemMap = new Map<string, { id: string; name: string; unitsSold: number; revenue: number }>();

    orders.forEach(order => {
      order.items.forEach(item => {
        const existing = itemMap.get(item.menuItemId) || { id: item.menuItemId, name: item.name, unitsSold: 0, revenue: 0 };
        existing.unitsSold += item.quantity;
        existing.revenue += item.price * item.quantity;
        itemMap.set(item.menuItemId, existing);
      });
    });

    const menuItems = this.menuService.getMenuItems();
    const result: TopProductSummary[] = Array.from(itemMap.values()).map(entry => {
      const found = menuItems.find(m => m.id === entry.id);
      return {
        id: entry.id,
        name: entry.name,
        category: found?.categoryName || 'General',
        unitsSold: entry.unitsSold,
        revenue: Number(entry.revenue.toFixed(2))
      };
    });

    return result.sort((a, b) => b.unitsSold - a.unitsSold).slice(0, limit);
  }

  getCategorySales(): CategorySalesSummary[] {
    const orders = this.getCompletedOrders();
    const menuItems = this.menuService.getMenuItems();
    const catMap = new Map<string, { itemsSold: number; totalRevenue: number }>();

    let grandRevenue = 0;

    orders.forEach(order => {
      order.items.forEach(item => {
        const food = menuItems.find(m => m.id === item.menuItemId);
        const catName = food?.categoryName || 'General';
        const existing = catMap.get(catName) || { itemsSold: 0, totalRevenue: 0 };
        const rev = item.price * item.quantity;
        existing.itemsSold += item.quantity;
        existing.totalRevenue += rev;
        grandRevenue += rev;
        catMap.set(catName, existing);
      });
    });

    return Array.from(catMap.entries()).map(([categoryName, data]) => ({
      categoryName,
      itemsSold: data.itemsSold,
      totalRevenue: Number(data.totalRevenue.toFixed(2)),
      percentage: grandRevenue > 0 ? Number(((data.totalRevenue / grandRevenue) * 100).toFixed(1)) : 0
    })).sort((a, b) => b.totalRevenue - a.totalRevenue);
  }

  getSalesByDay(lastDays: number = 7): { date: string; dayName: string; sales: number; orders: number }[] {
    const result: { date: string; dayName: string; sales: number; orders: number }[] = [];
    const orders = this.getCompletedOrders();

    for (let i = lastDays - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });

      const dayOrders = orders.filter(o => o.createdAt.startsWith(dateStr));
      const daySales = dayOrders.reduce((sum, o) => sum + o.total, 0);

      result.push({
        date: dateStr,
        dayName,
        sales: Number(daySales.toFixed(2)),
        orders: dayOrders.length
      });
    }

    return result;
  }

  exportOrdersToCsv(): void {
    const orders = this.orderService.getOrders();
    const headers = ['Order Number', 'Date', 'Type', 'Table', 'Customer', 'Items Count', 'Subtotal', 'Tax', 'Discount', 'Total', 'Payment Method', 'Status'];
    const rows = orders.map(o => [
      o.orderNumber,
      o.createdAt.substring(0, 10),
      o.orderType,
      o.tableNumber || 'N/A',
      `"${o.customerName || 'Guest'}"`,
      o.items.reduce((sum, i) => sum + i.quantity, 0),
      o.subtotal.toFixed(2),
      o.taxAmount.toFixed(2),
      o.discountAmount.toFixed(2),
      o.total.toFixed(2),
      o.paymentMethod,
      o.status
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `restaurant-sales-report-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
