import { useEffect, useState } from "react"
import { Modal, Tooltip } from 'antd';

function About() {

    const [products, setProducts] = useState([])
    const [carts, setCarts] = useState([])
    const [selectedProduct, setSelectedProduct] = useState({})
    console.log("🚀 ~ About ~ selectedProduct:", selectedProduct)

    const students = [
        {
            name: "Sabbir Hossain",
            id: 6546,
            department: "CSE",
            section: "7E"
        },
        {
            name: "Sabbir Hossain -2",
            id: 786,
            department: "EEE",
            section: "7E"
        },
        {
            name: "Sabbir Hossain -3",
            id: 76986,
            department: "BBA",
            section: "7E"
        },
        {
            name: "Sabbir Hossain - 4",
            id: 7867,
            department: "BBA",
            section: "7E"
        }
    ]

    useEffect(() => {
        fetch('https://dummyjson.com/products')
            .then(res => res.json())
            .then(data => setProducts(data.products));
    }, [])

    useEffect(() => {
        fetch('http://localhost:5000/api/tasks')
            .then(res => res.json())
            .then(data => console.log(data));
    }, [])

    function handleAddtoCart(product) {
        setCarts([...carts, product])
    }

    const [isModalOpen, setIsModalOpen] = useState(false);
    const showModal = () => {
        setIsModalOpen(true);
    };
    const handleOk = () => {
        setIsModalOpen(false);
    };
    const handleCancel = () => {
        setIsModalOpen(false);
    };

    return (
        <div className="px-10 py-20">
            {/* <h1>This is about page</h1> */}

            {/* <div className="flex flex-wrap gap-5">
                {
                    students.map((student, idx) => (
                        <div className="border rounded-lg p-5 bg-amber-100 space-y-3">
                            <h1 className="text-lg font-semibold">Name: {student.name}</h1>
                            <p>ID: {student.id}</p>
                            <p>Deprtment: {student.department}</p>
                            <p>Section: {student.section}</p>
                        </div>
                    ))
                }

            </div> */}

            <div className="flex gap-10 mt-10">
                <div className="grid grid-cols-3 gap-5  w-5/7">
                    {
                        products.map((product, idx) => (
                            <div className="border rounded-lg p-5 bg-amber-100 space-y-3">
                                <img src={product.thumbnail} alt="" className="h-[150px] mx-auto" />
                                {/* <h1 className="text-lg font-semibold line-clamp-1" title={product.title}>Product Name: {product.title}</h1> */}
                                <Tooltip title={product.title}>
                                    <h1 className="text-lg font-semibold line-clamp-1">{product.title}</h1>
                                </Tooltip>
                                <p>Price: ${product.price}</p>
                                <button onClick={() => { setIsModalOpen(true); setSelectedProduct(product) }} className="text-xs underline text-blue-500 cursor-pointer">See More Info</button>
                                <button onClick={() => handleAddtoCart(product)} className="bg-amber-500 text-white py-1.5 rounded-lg w-full cursor-pointer">Add to Cart </button>
                            </div>
                        ))
                    }

                </div>

                <div className="w-2/7">
                    {
                        carts.length === 0 ? (
                            <div className="p-3 border rounded-xl text-center text-red-500 text-lg">
                                No product added
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {
                                    carts.map((item, index) => (
                                        <div className="border flex items-center gap-2 rounded-lg p-3 bg-amber-100 space-y-2">
                                            <img src={item.thumbnail} alt="" className="w-[80px]" />
                                            <div>
                                                <h1 className="text-base font-semibold line-clamp-1">{item?.title}</h1>
                                                <p>Price: ${item?.price}</p>
                                            </div>
                                        </div>
                                    ))
                                }

                            </div>
                        )
                    }


                </div>
            </div>


            <Modal
                title="Product Details"
                closable={{ 'aria-label': 'Custom Close Button' }}
                open={isModalOpen}
                onOk={handleOk}
                onCancel={handleCancel}
            >
                <div>
                    <img src={selectedProduct.thumbnail} alt="" className="h-[150px] mx-auto" />
                    {/* <h1 className="text-lg font-semibold line-clamp-1" title={product.title}>Product Name: {product.title}</h1> */}
                    <Tooltip title={selectedProduct.title}>
                        <h1 className="text-lg font-semibold line-clamp-1">{selectedProduct.title}</h1>
                    </Tooltip>
                    <div className="text-base space-y-2 mt-5">
                        <p><span className="font-medium">Brand:</span> {selectedProduct.brand}</p>
                        <p>Category: {selectedProduct.category}</p>
                        <p>Price: ${selectedProduct.price}</p>
                        <p>Description: {selectedProduct.description}</p>
                    </div>
                </div>
            </Modal>

        </div>
    )
}

export default About