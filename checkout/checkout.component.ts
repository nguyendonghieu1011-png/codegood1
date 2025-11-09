import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { Country } from 'src/app/common/country';
import { Order } from 'src/app/common/order';
import { OrderItem } from 'src/app/common/order-item';
import { Purchase } from 'src/app/common/purchase';
import { State } from 'src/app/common/state';
import { CartService } from 'src/app/services/cart.service';
import { CheckoutService } from 'src/app/services/checkout.service';
import { Luv2ShopFormService } from 'src/app/services/luv2-shop-form.service';
import { Luv2ShopValidators } from 'src/app/validators/luv2-shop-validators';

@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.css'],
})
export class CheckoutComponent implements OnInit {
  checkoutFormGroup!: FormGroup;

  totalPrice: number = 0;
  totalQuantity: number = 0;

  creditCardYears: number[] = [];
  creditCardMonths: number[] = [];

  countries!: Country[];

  shippingAddressStates: State[] = [];
  billingAddressStates: State[] = [];

  // inject 1 instance của FormBuilder
  // formBuilder là 1 instance của FormBuilder, 1 service của Angular, giúp tạo form ngắn gọn
  constructor(
    private formBuilder: FormBuilder,
    private luv2ShopFormService: Luv2ShopFormService,
    private cartService: CartService,
    private checkoutService: CheckoutService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.reviewCartDetails();

    // biến `checkoutFormGroup`(FormGroup) đại diện cho toàn bộ biểu mẫu
    this.checkoutFormGroup = this.formBuilder.group({
      // customer : FormGroup con
      customer: this.formBuilder.group({
        firstName: new FormControl('', [
          Validators.required,
          Validators.minLength(2),
          Luv2ShopValidators.notOnlyWhitespace,
        ]),
        lastName: new FormControl('', [
          Validators.required,
          Validators.minLength(2),
          Luv2ShopValidators.notOnlyWhitespace,
        ]),
        email: new FormControl('', [
          Validators.required,
          Validators.pattern('^[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,4}$'),
        ]),
      }),

      shippingAddress: this.formBuilder.group({
        // các instance của FormControl
        country: new FormControl('', [Validators.required]), // gồm name, code

        street: new FormControl('', [
          Validators.required,
          Validators.minLength(2),
          Luv2ShopValidators.notOnlyWhitespace,
        ]),

        city: new FormControl('', [
          Validators.required,
          Validators.minLength(2),
          Luv2ShopValidators.notOnlyWhitespace,
        ]),

        state: new FormControl('', [Validators.required]),

        zipCode: new FormControl('', [
          Validators.required,
          Validators.minLength(2),
          Luv2ShopValidators.notOnlyWhitespace,
        ]),
      }),

      billingAddress: this.formBuilder.group({
        country: new FormControl('', [Validators.required]),

        street: new FormControl('', [
          Validators.required,
          Validators.minLength(2),
          Luv2ShopValidators.notOnlyWhitespace,
        ]),

        city: new FormControl('', [
          Validators.required,
          Validators.minLength(2),
          Luv2ShopValidators.notOnlyWhitespace,
        ]),

        state: new FormControl('', [Validators.required]),

        zipCode: new FormControl('', [
          Validators.required,
          Validators.minLength(2),
          Luv2ShopValidators.notOnlyWhitespace,
        ]),
      }),

      creditCard: this.formBuilder.group({
        cardType: new FormControl('', [Validators.required]),
        nameOnCard: new FormControl('', [
          Validators.required,
          Validators.minLength(2),
          Luv2ShopValidators.notOnlyWhitespace,
        ]),
        cardNumber: new FormControl('', [
          Validators.required,
          Validators.pattern('[0-9]{16}'),
        ]),
        securityCode: new FormControl('', [
          Validators.required,
          Validators.pattern('[0-9]{3}'),
        ]),
        expirationMonth: [''],
        expirationYear: [''],
      }),
    });

    const startMonth: number = new Date().getMonth() + 1; // tháng htai
    console.log('startMonth: ' + startMonth);

    this.luv2ShopFormService
      .getCreditCardMonths(startMonth)
      .subscribe((data) => {
        console.log('Retrieved credit card months: ' + JSON.stringify(data));
        this.creditCardMonths = data;
      });

    this.luv2ShopFormService.getCreditCardYear().subscribe((data) => {
      console.log('Retrieved credit card years: ' + JSON.stringify(data));
      this.creditCardYears = data;
    });

    this.luv2ShopFormService.getCountries().subscribe((data) => {
      console.log('Retrieved countries: ' + JSON.stringify(data));
      this.countries = data;
    });
  }

  reviewCartDetails() {
    this.cartService.totalQuantity.subscribe(
      (data) => (this.totalQuantity = data)
    );

    this.cartService.totalPrice.subscribe((data) => (this.totalPrice = data));
  }

  get firstName() {
    //lấy và trả về cho thằng gọi nó (firtName? ở trong html) là 1 formControl firstName ở trong FormGroup customer , mục đích là để kiểm tra ô nhập liệu nhập có đúng hay không
    // mục đích lấy formControl firstName ở trong FormGroup customer để kiểm tra trạng thái (hợp lệ hay lỗi)
    return this.checkoutFormGroup.get('customer.firstName');
  }
  get lastName() {
    return this.checkoutFormGroup.get('customer.lastName');
  }
  get email() {
    return this.checkoutFormGroup.get('customer.email');
  }
  get shippingAddressStreet() {
    return this.checkoutFormGroup.get('shippingAddress.street');
  }
  get shippingAddressCity() {
    return this.checkoutFormGroup.get('shippingAddress.city');
  }
  get shippingAddressState() {
    return this.checkoutFormGroup.get('shippingAddress.state');
  }
  get shippingAddressZipCode() {
    return this.checkoutFormGroup.get('shippingAddress.zipCode');
  }
  get shippingAddressCountry() {
    return this.checkoutFormGroup.get('shippingAddress.country');
  }
  //
  get billingAddressStreet() {
    return this.checkoutFormGroup.get('billingAddress.street');
  }
  get billingAddressCity() {
    return this.checkoutFormGroup.get('billingAddress.city');
  }
  get billingAddressState() {
    return this.checkoutFormGroup.get('billingAddress.state');
  }
  get billingAddressZipCode() {
    return this.checkoutFormGroup.get('billingAddress.zipCode');
  }
  get billingAddressCountry() {
    return this.checkoutFormGroup.get('billingAddress.country');
  }
  //
  get creditCardType() {
    return this.checkoutFormGroup.get('creditCard.cardType');
  }
  get creditCardNameOnCard() {
    return this.checkoutFormGroup.get('creditCard.nameOnCard');
  }
  get creditCardNumber() {
    return this.checkoutFormGroup.get('creditCard.cardNumber');
  }
  get creditCardSecurityCode() {
    return this.checkoutFormGroup.get('creditCard.securityCode');
  }

  copyShippingAddressToBillingAddress(event: Event) {
    // ktra trạng thái
    const isChecked = (event.target as HTMLInputElement).checked;
    if (isChecked) {
      // Copy all gtrị từ shippingAddress FormGroup sang billingAddress FormGroup.
      this.checkoutFormGroup.controls['billingAddress'].setValue(
        this.checkoutFormGroup.controls['shippingAddress'].value
      );

      // bug fix for states
      this.billingAddressStates = this.shippingAddressStates;
    } else {
      // Reset all controls trong billingAddress FormGroup về gtrị mặc định
      this.checkoutFormGroup.controls['billingAddress'].reset();

      // bug fix for states
      this.billingAddressStates = [];
    }
  }

  onSubmit() {
    console.log('Handling the submit button');

    //method markAllAsTouched(): đánh dấu all các formControls trong checkoutFormGroup đã được "chạm" (touched)
    // touched: cho bt ng dùng đã tương tác vs field (ví dụ: đã nhập hoặc click vào field) trong ô nhập liệu.
    if (this.checkoutFormGroup.invalid) {
      this.checkoutFormGroup.markAllAsTouched(); // hiển thị lỗi khi bấm "submit"
      return;
    }

    // set up order
    let order = new Order();
    order.totalPrice = this.totalPrice; // gán gtri biến totalPrice trong component cho totalPrice của order
    order.totalQuantity = this.totalQuantity;

    // lưu giỏ hàng (cartItems) từ cartService vào cartItems
    const cartItems = this.cartService.cartItems; 

    // // create orderItems from cartItems
    // let orderItems: OrderItem[] = [];
    // for ( let i = 0 ; i < cartItems.length; i++ ) {
    //   orderItems[i] = new OrderItem(cartItems[i]);
    // }

    // duyệt qua từng mục sp trong cartItems và lưu vào biến tempCartItem
    // gán biến tempCartItem vào danh sách chứa các mục sp(OrderItem) 
    let orderItems: OrderItem[] = cartItems.map(
      (tempCartItem) => new OrderItem(tempCartItem)
    );

    // set up purchase
    let purchase = new Purchase();

    // gán gtri nhóm customer(là các FormControl) từ checkoutFormGroup vào field customer của instance purchase
    purchase.customer = this.checkoutFormGroup.controls['customer'].value;

    // gán gtri nhóm shippingAddress(là các FormControl) từ checkoutFormGroup vào field shippingAddress của instance purchase
    purchase.shippingAddress = this.checkoutFormGroup.controls['shippingAddress'].value;
    
    // JSON.stringify(...): Chuyển object -> chuỗi JSON.
    // JSON.parse(...): Chuyển chuỗi JSON trở lại -> object ,tạo 1 bản sao sâu (deep copy) để đảm bảo không thay đổi tham chiếu gốc.
    const shippingState: State = JSON.parse(JSON.stringify(purchase.shippingAddress.state));
    const shippingCountry: Country = JSON.parse(JSON.stringify(purchase.shippingAddress.country));

    //Gán gtrị name từ shippingState và shippingCountry cho thuộc tính state và country của shippingAddress
    // ban đầu : state, country là object , đoạn mã này sẽ chuẩn hóa nó từ object -> string 
    purchase.shippingAddress.state = shippingState.name;
    purchase.shippingAddress.country = shippingCountry.name;

    // populate purchase - billingAddress
    purchase.billingAddress = this.checkoutFormGroup.controls['billingAddress'].value;
    const billingState: State = JSON.parse(
      JSON.stringify(purchase.billingAddress.state)
    );
    const billingCountry: Country = JSON.parse(
      JSON.stringify(purchase.billingAddress.country)
    );
    purchase.billingAddress.state = billingState.name;
    purchase.billingAddress.country = billingCountry.name;

    // populate purchase - order and orderItems
    purchase.order = order; 
    purchase.orderItems = orderItems;

    // call REST API via the CheckoutService
    this.checkoutService.placeOrder(purchase).subscribe({
      next: (response) => {
        alert(
          `Your order has been received.\nOrder tracking number: ${response.orderTrackingNumber}`
        );

        // reset cart
        this.resetCart();
      },
      error: (err) => {
        alert(`There was an error: ${err.message}`);
      },
    });
  }

  resetCart() {
    // reset cart data

    this.cartService.cartItems = []; // đặt lại array cartItems(giỏ hàng) về rỗng.
    this.cartService.totalPrice.next(0); // upadate gtri totalPrice (type BehaviorSubject) thành 0.
    this.cartService.totalQuantity.next(0); // upadate gtri toQuantity (type BehaviorSubject) thành 0.

    // đặt lại all các FormControl về gtri mặc định(null)
    this.checkoutFormGroup.reset(); 

    // điều hướng người dùng đến trang sản phẩm (/products)
    this.router.navigateByUrl('/products'); 
  }

  handleMonthAndYears() {
    //lấy FormGroup creditCard từ this.checkoutFormGroup để thao tác dễ dàng.
    const creditCardFormGroup = this.checkoutFormGroup.get('creditCard');

    const currentYear: number = new Date().getFullYear(); // năm htai
    // lấy gtrị của `field expirationYear`(năm chọn từ ô nhập liệu) từ FormGroup creditCard (nằm trong checkoutFormGroup) và chuyển nó từ string -> number
    const selectedYear: number = Number(
      creditCardFormGroup!.value.expirationYear
    );

    let startMonth: number;

    if (currentYear === selectedYear) {
      // bắt đầu tháng htại
      startMonth = new Date().getMonth() + 1;
    } else {
      startMonth = 1;
    }

    this.luv2ShopFormService
      .getCreditCardMonths(startMonth)
      .subscribe((data) => {
        console.log('Retrieved credit card months: ' + JSON.stringify(data));
        this.creditCardMonths = data;
      });
  }

  getStates(formGroupName: string) {
    const formGroup = this.checkoutFormGroup.get(formGroupName);

    // lấy code country từ field country trong FormGroup
    const countryCode = formGroup!.value.country.code;

    //  lấy name country từ field country trong FormGroup
    const countryName = formGroup!.value.country.name;

    console.log(`${formGroupName} country code: ${countryCode}`);
    console.log(`${formGroupName} country name: ${countryName}`);

    // gọi service và service gọi API lấy dsach tỉnh dựa vào code qgia
    this.luv2ShopFormService.getStates(countryCode).subscribe((data) => {
      // Nếu chọn quốc gia ở shippingAddress, update dsách tỉnh state trong shippingAddress
      if (formGroupName == 'shippingAddress') {
        this.shippingAddressStates = data;
      }
      // Nếu chọn quốc gia ở billingAddress, update dsách tỉnh cho địa chỉ thanh toán của billingAddress
      else {
        this.billingAddressStates = data;
      }

      // đặt tỉnh đầu tiên làm gtri mặc định cho field state trong biểu mẫu
      formGroup!.get('state')!.setValue(data[0]);
    });
  }
}

// two-way binding: khi nhập gtrị vào các ô nhập liệu trong HTML -> các field tương ứng (các FormControl trong FormGroup) trong component cũng đc tự động update với gtrị đó.

// FormGroup:  là một tập hợp các FormControl hoặc FormGroup con khác, được tạo bởi phương thức group của FormBuilder.
// dữ liệu trong component được chuyển qua html thông qua FormGroup and formControlName

// formGroup : trong HTML ràng buộc với FormGroup trong component, đảm bảo cấu trúc form được đồng bộ giữa TypeScript và HTML

// formControlName:  ánh xạ 1 FormControl trong component với 1 ô nhập liệu trong HTML, tạo đồng bộ dữ liệu 2 chiều.
// nhập giá trị ở các ô nhập liệu trong html thì ngay lập tức các field nhập liệu trong component cũng sẽ nhận được giá trị đó nhờ vào formControlName liên kết ô nhập liệu trong HTML với  FormControl trong component
// Nó tự động xử lý giá trị, validation, và trạng thái, giảm công viết code thủ công.
// Phù hợp với form phức tạp, như biểu mẫu thanh toán có nhiều trường.

// method copyShippingAddressToBillingAddress() :
// b1: thực thi công đoạn copy các gtrị trong `field nhập liệu(FormControl)` của shippingAddress FormGroup sang các `field nhập liệu(FormControl)` của billingAddress FormGroup
// b2:  thực thi file.html để hiển thị ra ữ liệu copy

// nếu không có [ngValue]="country" -> country: this.fb.group({name: [''],code: ['']}),
// nếu có  [ngValue]="country" -> country:[''],


// Yêu cầu của backend: Hầu hết các API backend yêu cầu dữ liệu địa chỉ ở dạng đơn giản (chuỗi String ) để dễ lưu vào cơ sở dữ liệu (như MySQL)