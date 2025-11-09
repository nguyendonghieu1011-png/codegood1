import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CartDtailsComponent } from './cart-dtails.component';

describe('CartDtailsComponent', () => {
  let component: CartDtailsComponent;
  let fixture: ComponentFixture<CartDtailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CartDtailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CartDtailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
