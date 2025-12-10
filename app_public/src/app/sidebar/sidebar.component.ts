// app_public/src/app/sidebar/sidebar.component.ts

import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent implements OnInit {

  @Input() content: string; // 부모로부터 string 데이터를 받습니다.

  constructor() { }

  ngOnInit(): void {
  }

}